import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isDatacenterIp, isDatacenterCity, isCountryRateSaturated, isHighRiskScraperCountry, COUNTRY_DAILY_MAX, COUNTRY_DAILY_WINDOW_MS } from "@/lib/bot-filter";

// UA 大类归因(12/26 加: 定位脉冲流量来源,不存完整 UA——隐私合规)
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

async function lookupGeo(ip: string): Promise<{ country: string; city: string; region: string }> {
  // Primary: ipapi.co (HTTPS, 1000/day free, no key required)
  try {
    const res = await fetch(`https://ipapi.co/${ip}/json/`, {
      signal: AbortSignal.timeout(3000),
      headers: { "User-Agent": "ChineseCultureStudio/1.0" },
    });
    if (res.ok) {
      const data = await res.json();
      if (data.country_code && !data.error) {
        return {
          country: data.country_code || "Unknown",
          city: data.city || "",
          region: data.region || "",
        };
      }
    }
  } catch { /* fall through to backup */ }

  // Backup: ip-api.com (HTTP only on free tier, may be blocked by some hosts)
  try {
    const res = await fetch(`http://ip-api.com/json/${ip}?fields=countryCode,city,regionName`, {
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.countryCode) {
        return {
          country: data.countryCode,
          city: data.city || "",
          region: data.regionName || "",
        };
      }
    }
  } catch { /* fall through */ }

  return { country: "Unknown", city: "", region: "" };
}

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

    await prisma.visit.create({
      data: { page: storedPage, country, city, region, referrer, isDatacenter: isDC, uaClass: classifyUA(req.headers.get("user-agent") || "") },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
