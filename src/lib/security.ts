import { NextRequest, NextResponse } from "next/server";
import { BASE_HOST } from "@/lib/config";

// 可信客户端 IP: 取 XFF 末段(边缘代理附加的最后一跳), 防止客户端伪造首段绕过限流/白名单
export function clientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for") || "";
  const parts = xff.split(",").map(s => s.trim()).filter(Boolean);
  if (parts.length) return parts[parts.length - 1];
  return req.headers.get("cf-connecting-ip") || "";
}

// ── In-memory rate limiter (per-IP, resets on restart) ──

const rateMap = new Map<string, { count: number; resetAt: number }>();

const LIMITS: Record<string, { max: number; windowSec: number }> = {
  "/api/checkout": { max: 10, windowSec: 60 },
  "/api/webhook": { max: 30, windowSec: 60 },
  "/api/track": { max: 60, windowSec: 60 },
  "/api/report": { max: 5, windowSec: 60 },
  "/api/cron": { max: 3, windowSec: 3600 },
  default: { max: 100, windowSec: 60 },
};

export function checkRateLimit(req: NextRequest): NextResponse | null {
  const path = req.nextUrl.pathname;
  const ip = clientIp(req) || "127.0.0.1";

  const key = `${ip}:${path}`;
  const limit = LIMITS[path] ?? LIMITS.default;
  const now = Date.now();

  const entry = rateMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateMap.set(key, { count: 1, resetAt: now + limit.windowSec * 1000 });
    return null;
  }

  entry.count++;
  if (entry.count > limit.max) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  return null;
}

// ── CSRF check for mutation endpoints ──

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

export function checkCsrf(req: NextRequest): NextResponse | null {
  if (SAFE_METHODS.includes(req.method)) return null;

  const origin = req.headers.get("origin");
  if (!origin) return null; // same-origin requests or non-browser clients

  const allowedHosts = [
    "culture-of-china.com",
    "chineseculture.app",
    BASE_HOST,
    "localhost:3000",
  ];

  // PayPal browser redirects (rm=2 return POST) and IPN carry PayPal origins —
  // only whitelisted for PayPal-specific routes.
  const path = req.nextUrl.pathname;
  if (path === "/api/paypal/return" || path.startsWith("/api/webhook/paypal")) {
    allowedHosts.push("www.paypal.com", "www.sandbox.paypal.com");
  }

  let originHost: string;
  try {
    originHost = new URL(origin).hostname;
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const isAllowed = allowedHosts.some((h) => originHost === h);
  if (!isAllowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return null;
}

// ── Bot / crawler detection ──

const BOT_PATTERNS = [
  // ── AI training data scrapers (blocked) ──
  /bytespider/i,        // ByteDance / Toutiao
  /petalbot/i,          // Huawei
  /sogou/i,             // Sogou
  /yisouspider/i,       // Shenma
  /anthropic-ai/i,      // Anthropic AI training
  /cohere-ai/i,         // Cohere AI training
  // ── Aggressive SEO / non-search crawlers (blocked) ──
  /ccbot/i,             // Common Crawl (too aggressive)
  /ahrefsbot/i,         // Ahrefs SEO
  /semrushbot/i,        // Semrush
  /mj12bot/i,           // Majestic
  /dotbot/i,            // Moz
  /amazonbot/i,         // Amazon crawler
  /googleother/i,       // Google non-search crawler
  /blexbot/i,           // WebMeUp crawler
  // ── AI search/indexing bots allowed: ClaudeBot, GPTBot, PerplexityBot ──
];

export function isBadBot(userAgent: string | null): boolean {
  if (!userAgent) return false;
  return BOT_PATTERNS.some((p) => p.test(userAgent));
}
