import createMiddleware from "next-intl/middleware";
import { defaultLocale } from "@/i18n-config";
import { NextRequest, NextResponse } from "next/server";
import { isBadBot, checkRateLimit, checkCsrf } from "@/lib/security";
import { BASE_URL } from "@/lib/config";

const intlMiddleware = createMiddleware({
  locales: ["en", "ru", "ja", "ko", "uk"],
  defaultLocale,
  localePrefix: "as-needed",
});

export default function middleware(req: NextRequest) {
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
      "> Discover ancient Chinese wisdom — I Ching divination, Chinese name creation, auspicious date selection, and palm reading.",
      "",
      "## Core Tools",
      `- [I Ching Divination](${BASE_URL}/divination): Traditional 3-coin method with hexagram interpretations.`,
      `- [Chinese Name Creation](${BASE_URL}/naming): Authentic names based on Bazi and Five Elements.`,
      `- [Auspicious Date Selection](${BASE_URL}/calendar): Favorable dates from the Chinese almanac.`,
      `- [Palm Reading](${BASE_URL}/palm-reading): AI-powered palm line analysis.`,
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
