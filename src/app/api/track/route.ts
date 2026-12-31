import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isDatacenterIp, isDatacenterCity, isCountryRateSaturated, isHighRiskScraperCountry, COUNTRY_DAILY_MAX, COUNTRY_DAILY_WINDOW_MS } from "@/lib/bot-filter";

// UA 大类归因(12/26 加: 定位脉冲流量来源,不存完整 UA——隐私合规)
// 多语言清扫检测器(12/27): 同指纹10分钟内扫同一页面≥4语言 = 爬虫签名
// 轻量内存版(单实例), 命中者统计剔除(isDatacenter=true) + uaClass 标 sweeper
// AI 爬虫白名单(12/27 用户指示: AI 数据引用放行, 标注 ai-bot 供观察)
const AI_BOTS = /gptbot|claudebot|anthropic-ai|perplexitybot|google-extended|ccbot|cohere-ai|applebot-extended|chatgpt-user|oai-searchbot|meta-externalagent/i;
function isAiBot(ua: string): boolean { return AI_BOTS.test(ua || ''); }

// 指纹冷却(清扫/高频命中后 30 分钟 429)
const cooldownMap = new Map<string, number>();
const freqMap = new Map<string, { count: number; ts: number }>();
const FREQ_WINDOW_MS = 2 * 60_000;
const FREQ_MAX = 20;
const COOLDOWN_MS = 30 * 60_000;

const sweepMap = new Map<string, { pages: Map<string, Set<string>>; ts: number }>();
const SWEEP_WINDOW_MS = 10 * 60_000;
const SWEEP_LANGS = 4;
function stripLocale(path: string): string {
  return path.replace(/^\/(ru|ja|ko|uk)(?=\/|$)/, '');
}
function langOf(path: string): string {
  const m = path.match(/^\/(ru|ja|ko|uk)(?=\/|$)/);
  return m ? m[1] : 'en';
}
function detectSweep(fp: string, path: string): boolean {
  if (!fp || fp === 'unknown') return false;
  const now = Date.now();
  if (sweepMap.size > 3000) { // 内存上限, 清最旧一半
    const keys = Array.from(sweepMap.keys()).slice(0, 1500);
    for (const k of keys) sweepMap.delete(k);
  }
  let entry = sweepMap.get(fp);
  if (!entry || now - entry.ts > SWEEP_WINDOW_MS) {
    entry = { pages: new Map(), ts: now };
    sweepMap.set(fp, entry);
  }
  entry.ts = now;
  const stem = stripLocale(path);
  let langs = entry.pages.get(stem);
  if (!langs) { langs = new Set(); entry.pages.set(stem, langs); }
  langs.add(langOf(path));
  // 12/31 加强: /speaker 系列被重点盯梢,同指纹同页 ≥2 语言即判定(常规页仍 ≥4)
  const minLangs = /^\/?speaker/.test(stem) ? 2 : SWEEP_LANGS;
  return langs.size >= minLangs;
}

// 跨指纹监控签名(12/28 用户定 A, 仅统计剔除不拦截):
// 代理池爬虫每请求换 IP → 同指纹检测失效; 补两个跨指纹特征:
//   1) 同国家+城市+页面 1 秒内双抓(程序化重试, 实测 8ms 级双抓)
//   2) 同页面+国家 1 小时内 ≥3 个城市访问(分布式取页)
// 命中者与 sweeper 同标签(统计剔除 isDatacenter=true), 不加 429 冷却——不伤真实用户。
const pageCityTsMap = new Map<string, number>();
const pageCitiesMap = new Map<string, { cities: Set<string>; ts: number }>();
const DOUBLE_FETCH_MS = 1000;
const MULTI_CITY_WINDOW_MS = 60 * 60_000;
const MULTI_CITY_MIN = 3;

function detectCrossFingerprint(country: string, city: string, page: string, referrer: string): boolean {
  const now = Date.now();
  let hit = false;
  // 签名1: 同城同页 1 秒内双抓
  if (city) {
    const key1 = `${country}|${city}|${page}`;
    const last = pageCityTsMap.get(key1);
    if (last !== undefined && now - last <= DOUBLE_FETCH_MS) hit = true;
    pageCityTsMap.set(key1, now);
    if (pageCityTsMap.size > 10000) pageCityTsMap.clear();
  }
  // 签名2: 同页同国 1 小时内 ≥3 城市(仅直接访问无引荐——真实搜索流量有 referrer,不误伤)
  if (!referrer) {
    const key2 = `${country}|${page}`;
    let entry = pageCitiesMap.get(key2);
    if (!entry || now - entry.ts > MULTI_CITY_WINDOW_MS) {
      entry = { cities: new Set([city]), ts: now };
      pageCitiesMap.set(key2, entry);
    } else {
      entry.cities.add(city);
      if (entry.cities.size >= MULTI_CITY_MIN) hit = true;
    }
    if (pageCitiesMap.size > 5000) pageCitiesMap.clear();
  }
  return hit;
}

function classifyUA(ua: string): string {
  if (!ua) return "";
  const u = ua.toLowerCase();
  if (/bot|crawler|spider|slurp|bingpreview|google-inspection|petalbot|bytespider|semrush|ahref|facebookexternalhit|telegrambot|whatsapp|twitterbot|headless|phantom/i.test(u)) return "bot";
  if (/ipad|tablet/i.test(u)) return "tablet";
  if (/mobile|iphone|android|ipod/i.test(u)) return "mobile";
  if (/windows|macintosh|mac os x|linux|cros/i.test(u)) return "desktop";
  return "other";
}

// Rate limiter: block IPs making > 5 requests in 10 seconds (crawler signature)
const rateMap = new Map<string, number[]>();
const RATE_WINDOW_MS = 10_000;
const RATE_MAX = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = rateMap.get(ip) || [];
  const recent = timestamps.filter(t => now - t < RATE_WINDOW_MS);
  recent.push(now);
  rateMap.set(ip, recent);
  if (recent.length > 200) rateMap.delete(ip); // cleanup stale entries
  return recent.length > RATE_MAX;
}

import { lookupGeo } from "@/lib/geo";

export async function POST(req: NextRequest) {
  try {
    // ── Skip tracking when test mode cookie is set ──
    const testMode = req.cookies.get("cc_test_mode")?.value;
    if (testMode === "1") {
      return NextResponse.json({ ok: true, skipped: "test" });
    }

    const ip =
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "";

    // ── Rate limit: block crawlers making rapid-fire requests ──
    if (ip && isRateLimited(ip)) {
      return NextResponse.json({ ok: true, skipped: "rate_limit" });
    }

    const { page, event, referrer: payloadReferrer } = await req.json();

    const countryHeader =
      req.headers.get("cf-ipcountry") ||
      req.headers.get("x-vercel-ip-country") ||
      "";

    let country = countryHeader || "Unknown";

    // ── Country-level burst limits: throttle high-risk scraper countries ──
    // (in-memory; header country only — geo not resolved yet)
    if (isCountryRateSaturated(country)) {
      return NextResponse.json({ ok: true, skipped: "country_rate_limit" });
    }

    let city = "";
    let region = "";

    // cf-ipcountry alone doesn't give city; use ip-api for city detail
    if (ip && ip !== "127.0.0.1" && ip !== "::1") {
      const geo = await lookupGeo(ip);
      country = geo.country || country;
      city = geo.city;
      region = geo.region;
    }

    // Attribution: prefer the client-sent document.referrer (the request's own
    // Referer header is always our own page URL, useless for acquisition).
    // Internal navigation and direct visits are stored as "".
    const OWN_DOMAINS = ["culture-of-china.com", "localhost", "127.0.0.1"];
    const isOwn = (ref: string) => OWN_DOMAINS.some((d) => ref.includes(d));
    let referrer = typeof payloadReferrer === "string" ? payloadReferrer.trim() : "";
    if (referrer && isOwn(referrer)) referrer = "";
    if (!referrer) {
      const headerRef = req.headers.get("referer") || "";
      if (headerRef && !isOwn(headerRef)) referrer = headerRef;
    }

    // Click events use __click__: prefix so report can separate them from page views
    const storedPage = event ? `__click__:${event}` : page;

    const isDC = isDatacenterIp(ip) || isDatacenterCity(city, region) || (isHighRiskScraperCountry(country) && !city);

    // ── Country daily quota (DB-backed, restart-proof) — DC traffic only ──
    // 9/22 fix: the old check counted ALL rows of the country (using the
    // pre-geo header country) and skipped every request once exhausted.
    // Result: real RU/UA buyers had their whole funnel — pageviews AND click
    // events — silently dropped every day after ~09:00Z when Moscow DC
    // crawlers burned the 3/day quota (evidence: 9/20 Элина & 9/21 Anastasiia
    // completed free purchases with zero recorded events; DailyReport showed
    // freeTrials=1 with form_submit=0). New rules:
    //   1. check runs after geo resolution (works even without country header)
    //   2. only isDatacenter rows count toward the quota
    //   3. only isDatacenter requests are skipped — real users always pass
    if (isHighRiskScraperCountry(country) && isDC) {
      const dayAgo = new Date(Date.now() - COUNTRY_DAILY_WINDOW_MS);
      const dailyDcWrites = await prisma.visit.count({
        where: { country, isDatacenter: true, createdAt: { gte: dayAgo } },
      });
      if (dailyDcWrites >= COUNTRY_DAILY_MAX) {
        return NextResponse.json({ ok: true, skipped: "country_daily_quota" });
      }
    }

    // 清扫签名检测
    const sweepFpRaw = ip + "|" + (req.headers.get("user-agent") || "");
    const sweepFp = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sweepFpRaw)))).map(b => b.toString(16).padStart(2, "0")).join("");
    const uaRaw = req.headers.get("user-agent") || "";
    const isSweeper = detectSweep(sweepFp, storedPage);
    const isMonitor = detectCrossFingerprint(country, city, storedPage, referrer);
    const aiBot = isAiBot(uaRaw);
    // 冷却检查: 清扫命中或高频 → 后续 429
    const nowMs = Date.now();
    const coolUntil = cooldownMap.get(sweepFp) || 0;
    if (nowMs < coolUntil) {
      // 限频落库观察(每指纹每分钟最多 1 条 blocked, 不影响统计 isDatacenter=true)
      const blockedKey = "blk:" + sweepFp;
      const lastBlocked = cooldownMap.get(blockedKey) || 0;
      if (nowMs - lastBlocked > 60_000) {
        cooldownMap.set(blockedKey, nowMs);
        await prisma.visit.create({
          data: { page: storedPage, country, city, region, referrer, isDatacenter: true, uaClass: "blocked" },
        }).catch(() => {});
      }
      return NextResponse.json({ ok: true, skipped: "cooldown" }, { status: 429 });
    }
    if (isSweeper) { cooldownMap.set(sweepFp, nowMs + COOLDOWN_MS); }
    // 12/31 加强: 跨指纹签名(双抓/多城接力)命中同样 429 冷却 30 分钟(原仅统计剔除)
    if (isMonitor) { cooldownMap.set(sweepFp, nowMs + COOLDOWN_MS); }
    // 高频检测(对非 AI 白名单指纹)
    if (!aiBot) {
      let f = freqMap.get(sweepFp);
      if (!f || nowMs - f.ts > FREQ_WINDOW_MS) { f = { count: 0, ts: nowMs }; freqMap.set(sweepFp, f); }
      f.count++;
      if (f.count > FREQ_MAX) { cooldownMap.set(sweepFp, nowMs + COOLDOWN_MS); }
    }
    if (freqMap.size > 5000) { freqMap.clear(); }
    if (cooldownMap.size > 5000) { cooldownMap.clear(); }

    await prisma.visit.create({
      data: { page: storedPage, country, city, region, referrer, isDatacenter: isDC || isSweeper || isMonitor, uaClass: (isSweeper || isMonitor) ? "sweeper" : aiBot ? "ai-bot" : classifyUA(uaRaw) },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
