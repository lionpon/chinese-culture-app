import createMiddleware from "next-intl/middleware";
import { defaultLocale } from "@/i18n-config";
import { NextRequest, NextResponse } from "next/server";
import { isBadBot, checkRateLimit, checkCsrf, clientIp } from "@/lib/security";
import { BASE_URL } from "@/lib/config";

const intlMiddleware = createMiddleware({
  locales: ["en", "ru", "ja", "ko", "uk"],
  defaultLocale,
  localePrefix: "as-needed",
});

// ── /admin IP 白名单(12/28 用户定) ──
// 环境变量 ADMIN_IP_WHITELIST: 逗号分隔,支持精确 IP(IPv4/IPv6)与 CIDR(如 240e:390::/64)。
// 未配置(空)时不拦截,维持原行为(超管鉴权仍兜底)。命中管理员路径的非白名单 IP → 404(不暴露后台存在)。
const ADMIN_IP_WHITELIST = (process.env.ADMIN_IP_WHITELIST || "")
  .split(",")
  .map(s => s.trim())
  .filter(Boolean);

function ipToBytes(ip: string): number[] | null {
  if (ip.includes(":")) {
    // ::ffff:a.b.c.d 映射形式 → 按 IPv4 处理
    const v4mapped = ip.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i);
    if (v4mapped) return ipToBytes(v4mapped[1]);
    const [addr] = ip.split("%"); // 去 zone id
    let head = addr;
    let tail = "";
    if (head.includes("::")) {
      [head, tail] = head.split("::");
    }
    const hg = head ? head.split(":") : [];
    const tg = tail ? tail.split(":") : [];
    const groups = [...hg, ...Array(8 - hg.length - tg.length).fill("0"), ...tg];
    if (groups.length !== 8) return null;
    const bytes: number[] = [];
    for (const g of groups) {
      if (!/^[0-9a-f]{1,4}$/i.test(g)) return null;
      const v = parseInt(g, 16);
      bytes.push((v >> 8) & 0xff, v & 0xff);
    }
    return bytes;
  }
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  const nums = parts.map(Number);
  if (nums.some(n => Number.isNaN(n) || n < 0 || n > 255)) return null;
  return nums;
}

function bytesMatchPrefix(ipBytes: number[], entryBytes: number[], bits: number): boolean {
  const full = Math.ceil(bits / 8);
  for (let i = 0; i < full; i++) {
    if (ipBytes[i] !== entryBytes[i]) return false;
  }
  const rem = bits % 8;
  if (rem > 0 && ipBytes[full] !== undefined) {
    const mask = 0xff << (8 - rem);
    if ((ipBytes[full] & mask) !== (entryBytes[full] & mask)) return false;
  }
  return true;
}

function ipInWhitelist(ip: string): boolean {
  if (!ip) return false;
  const ipBytes = ipToBytes(ip);
  if (!ipBytes) return false;
  for (const entry of ADMIN_IP_WHITELIST) {
    if (entry.includes("/")) {
      const [net, bitsStr] = entry.split("/");
      const bits = Number(bitsStr);
      const maxBits = net.includes(":") ? 128 : 32;
      if (!Number.isInteger(bits) || bits < 0 || bits > maxBits) continue;
      const netBytes = ipToBytes(net);
      if (!netBytes) continue;
      if (bytesMatchPrefix(ipBytes, netBytes, bits)) return true;
    } else {
      if (entry === ip) return true;
      // 字节级比较: 兼容 ::ffff:x.x.x.x 映射形式与 IPv6 大小写差异
      const entryBytes = ipToBytes(entry);
      if (entryBytes && entryBytes.length === ipBytes.length && entryBytes.every((b, i) => b === ipBytes[i])) return true;
    }
  }
  return false;
}

function isAdminPath(pathname: string): boolean {
  if (pathname.startsWith("/api/admin")) return true;
  return /^(\/(ru|ja|ko|uk))?\/admin(\/|$)/.test(pathname);
}

export default function middleware(req: NextRequest) {
  // ── /admin IP 白名单拦截(仅白名单配置非空时生效) ──
  if (ADMIN_IP_WHITELIST.length > 0 && isAdminPath(req.nextUrl.pathname)) {
    if (!ipInWhitelist(clientIp(req))) {
      return new NextResponse("Not Found", { status: 404 });
    }
  }

  // ── Test mode toggle — ?test=1 enables, ?test=0 disables ──
  const testParam = req.nextUrl.searchParams.get("test");
  if (testParam === "1" || testParam === "0") {
    const url = req.nextUrl.clone();
    url.searchParams.delete("test");
    const response = NextResponse.redirect(url);
    if (testParam === "1") {
      response.cookies.set("cc_test_mode", "1", {
        path: "/",
        maxAge: 365 * 24 * 60 * 60, // 1 year
        sameSite: "lax",
        httpOnly: false, // allow client-side AnalyticsTracker to read
      });
    } else {
      response.cookies.set("cc_test_mode", "", {
        path: "/",
        maxAge: 0, // expire immediately
        sameSite: "lax",
      });
    }
    return response;
  }

  // ── llms.txt — AI discoverability ──
  if (req.nextUrl.pathname === "/llms.txt") {
    const txt = [
      "# Chinese Culture Studio",
      "> Discover ancient Chinese wisdom — I Ching divination, Chinese name creation, auspicious date selection, and dream interpretation.",
      "",
      "## Core Tools",
      `- [I Ching Divination](${BASE_URL}/divination): Traditional 3-coin method with hexagram interpretations.`,
      `- [Chinese Name Creation](${BASE_URL}/naming): Authentic names based on Bazi and Five Elements.`,
      `- [Auspicious Date Selection](${BASE_URL}/calendar): Favorable dates from the Chinese almanac.`,
      "",
      "## Guides",
      `- [I Ching Beginner](${BASE_URL}/guide/iching-beginner) · [Full Guide](${BASE_URL}/guide/iching)`,
      `- [Five Elements](${BASE_URL}/guide/five-elements) · [Chinese Zodiac](${BASE_URL}/guide/chinese-zodiac)`,
      `- [Feng Shui](${BASE_URL}/guide/feng-shui) · [Face Reading](${BASE_URL}/guide/face-reading)`,
      `- [Dream Interpretation](${BASE_URL}/guide/dream-meaning) · [Lucky Numbers](${BASE_URL}/guide/lucky-numbers)`,
      "",
      "## Daily",
      `- [Daily I Ching](${BASE_URL}/daily) · [NFL Predictions](${BASE_URL}/nfl)`,
      "",
      "## Languages",
      "English, Russian, Japanese, Korean.",
      "",
      "## About",
      "Algorithmic cultural interpretations from classical Chinese texts (Zhouyi, Tong Shu). Entertainment purposes.",
      `RSS: ${BASE_URL}/api/rss`,
    ].join("\n");
    return new NextResponse(txt, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  // Block known aggressive bots
  const ua = req.headers.get("user-agent");
  if (isBadBot(ua)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  // Rate limit + CSRF for API routes
  if (req.nextUrl.pathname.startsWith("/api/")) {
    const rateLimit = checkRateLimit(req);
    if (rateLimit) return rateLimit;

    const csrf = checkCsrf(req);
    if (csrf) return csrf;

    return NextResponse.next();
  }

  // CanonicalHead 用：把原始路径传给 RSC（不含查询串，防 utm 污染 canonical）
  req.headers.set("x-original-path", req.nextUrl.pathname);

  return intlMiddleware(req);
}

export const config = {
  matcher: [
    "/llms.txt",
    "/((?!_next|_vercel|favicon.ico|fonts|.*\\..*).*)",
    "/api/(.*)",
  ],
};
