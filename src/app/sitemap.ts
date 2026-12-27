import type { MetadataRoute } from "next";
import { BASE_URL } from "@/lib/config";
import { EVENTS, MONTHS_2027, YEAR } from "@/data/auspicious-events";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = BASE_URL;

  const pages = [
    { path: "", priority: 1, changeFreq: "weekly" as const },
    { path: "/naming", priority: 0.9, changeFreq: "weekly" as const },
    { path: "/calendar", priority: 0.9, changeFreq: "weekly" as const },
    { path: "/divination", priority: 0.9, changeFreq: "weekly" as const },
    { path: "/dream-interpretation", priority: 0.9, changeFreq: "weekly" as const },
    { path: "/guide/chinese-name", priority: 0.7, changeFreq: "monthly" as const },
    { path: "/guide/chinese-name-boy", priority: 0.8, changeFreq: "weekly" as const },
    { path: "/guide/chinese-name-girl", priority: 0.8, changeFreq: "weekly" as const },
    { path: "/guide/iching", priority: 0.7, changeFreq: "monthly" as const },
    { path: "/guide/iching-beginner", priority: 0.6, changeFreq: "monthly" as const },
    { path: "/guide/auspicious-dates", priority: 0.7, changeFreq: "monthly" as const },
    { path: "/guide/wedding-dates-2026", priority: 0.6, changeFreq: "monthly" as const },
    { path: "/guide/chinese-zodiac", priority: 0.6, changeFreq: "monthly" as const },
    { path: "/guide/zodiac-compatibility", priority: 0.7, changeFreq: "monthly" as const },
    { path: "/guide/five-elements", priority: 0.6, changeFreq: "monthly" as const },
    { path: "/guide/chinese-new-year-2027", priority: 0.6, changeFreq: "monthly" as const },
    { path: "/guide/lucky-numbers", priority: 0.6, changeFreq: "monthly" as const },
    { path: "/guide/feng-shui", priority: 0.7, changeFreq: "monthly" as const },
    { path: "/guide/face-reading", priority: 0.7, changeFreq: "monthly" as const },
    { path: "/guide/dream-meaning", priority: 0.7, changeFreq: "monthly" as const },
    { path: "/tools/zodiac-calculator", priority: 0.7, changeFreq: "monthly" as const },
    { path: "/tools/lunar-calendar", priority: 0.8, changeFreq: "weekly" as const },
    { path: "/tools/five-elements-test", priority: 0.7, changeFreq: "monthly" as const },
    { path: "/world-cup", priority: 0.9, changeFreq: "daily" as const },
    { path: "/nfl", priority: 0.9, changeFreq: "daily" as const },
    { path: "/goat-2027", priority: 0.9, changeFreq: "weekly" as const },
    { path: "/goat-2027/rat", priority: 0.7, changeFreq: "weekly" as const },
    { path: "/goat-2027/ox", priority: 0.7, changeFreq: "weekly" as const },
    { path: "/goat-2027/tiger", priority: 0.7, changeFreq: "weekly" as const },
    { path: "/goat-2027/rabbit", priority: 0.7, changeFreq: "weekly" as const },
    { path: "/goat-2027/dragon", priority: 0.7, changeFreq: "weekly" as const },
    { path: "/goat-2027/snake", priority: 0.8, changeFreq: "weekly" as const },
    { path: "/goat-2027/horse", priority: 0.7, changeFreq: "weekly" as const },
    { path: "/goat-2027/goat", priority: 0.8, changeFreq: "weekly" as const },
    { path: "/goat-2027/monkey", priority: 0.7, changeFreq: "weekly" as const },
    { path: "/goat-2027/rooster", priority: 0.7, changeFreq: "weekly" as const },
    { path: "/goat-2027/dog", priority: 0.7, changeFreq: "weekly" as const },
    { path: "/goat-2027/pig", priority: 0.7, changeFreq: "weekly" as const },
    { path: "/goat-2027/cny-calendar", priority: 0.8, changeFreq: "weekly" as const },
    { path: "/tools/cny-greeting", priority: 0.7, changeFreq: "monthly" as const },
    { path: "/speaker", priority: 0.8, changeFreq: "monthly" as const },
    { path: "/speaker/kit", priority: 0.5, changeFreq: "monthly" as const },
    { path: "/about", priority: 0.5, changeFreq: "monthly" as const },
    { path: "/privacy", priority: 0.3, changeFreq: "yearly" as const },
    { path: "/terms", priority: 0.3, changeFreq: "yearly" as const },
  ];

  // Daily hexagram & World Cup pages EXCLUDED from sitemap
  // These are thin-content pages (one hexagram/match per page).
  // Including them in sitemap caused 368 "Discovered - not indexed" flags
  // which dragged down overall domain quality score in Google Search Console.
  // Pages remain accessible but Google discovers them via internal links instead.

  const allPages = pages;

  // 程序化文章（insights, A线自动生成）
  try {
    const { prisma } = await import("@/lib/db");
    const articles = await prisma.$queryRawUnsafe<{ slug: string }[]>(
      `SELECT slug FROM "ProgrammaticArticle" WHERE status='published'`
    );
    for (const a of articles) {
      allPages.push({ path: `/insights/${a.slug}`, priority: 0.6, changeFreq: "weekly" as const });
    }
  } catch { /* 表未建或 DB 不可达时静默跳过 */ }

  // English URLs
  const enEntries = allPages.map(({ path, priority, changeFreq }) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: changeFreq,
    priority,
    alternates: {
      languages: {
        en: `${baseUrl}${path}`,
        ru: `${baseUrl}/ru${path}`,
        ja: `${baseUrl}/ja${path}`,
        ko: `${baseUrl}/ko${path}`,
      },
    },
  }));

  // Russian URLs
  const ruEntries = allPages.map(({ path, priority, changeFreq }) => ({
    url: `${baseUrl}/ru${path}`,
    lastModified: new Date(),
    changeFrequency: changeFreq,
    priority: path === "" ? 0.9 : priority - 0.1,
    alternates: {
      languages: {
        en: `${baseUrl}${path}`,
        ru: `${baseUrl}/ru${path}`,
        ja: `${baseUrl}/ja${path}`,
        ko: `${baseUrl}/ko${path}`,
      },
    },
  }));

  // Japanese URLs
  const jaEntries = allPages.map(({ path, priority, changeFreq }) => ({
    url: `${baseUrl}/ja${path}`,
    lastModified: new Date(),
    changeFrequency: changeFreq,
    priority: path === "" ? 0.9 : priority - 0.1,
    alternates: {
      languages: {
        en: `${baseUrl}${path}`,
        ru: `${baseUrl}/ru${path}`,
        ja: `${baseUrl}/ja${path}`,
      },
    },
  }));

  // Korean URLs
  const koEntries = allPages.map(({ path, priority, changeFreq }) => ({
    url: `${baseUrl}/ko${path}`,
    lastModified: new Date(),
    changeFrequency: changeFreq,
    priority: path === "" ? 0.9 : priority - 0.1,
    alternates: {
      languages: {
        en: `${baseUrl}${path}`,
        ru: `${baseUrl}/ru${path}`,
        ja: `${baseUrl}/ja${path}`,
        ko: `${baseUrl}/ko${path}`,
      },
    },
  }));

  // Ukrainian URLs — 2026-11-05 实验：仅 girl 页入 sitemap（uk 唯一全量翻译页；
  // 其余 /uk/* 路由按 en 回退可访问，但不主动推入 sitemap，控制实验面）
  const ukEntries = [{ path: "/guide/chinese-name-girl", priority: 0.8, changeFreq: "weekly" as const }].map(({ path, priority, changeFreq }) => ({
    url: `${baseUrl}/uk${path}`,
    lastModified: new Date(),
    changeFrequency: changeFreq,
    priority: priority - 0.1,
    alternates: {
      languages: {
        en: `${baseUrl}${path}`,
        ru: `${baseUrl}/ru${path}`,
        ja: `${baseUrl}/ja${path}`,
        ko: `${baseUrl}/ko${path}`,
        uk: `${baseUrl}/uk${path}`,
      },
    },
  }));

  // Date long-tail pages (content factory batch 1) — English only for now.
  // Kept out of `pages` on purpose: that array multiplies every path by 4 locales,
  // and ru/ja/ko batches ship only after the en batch proves itself.
  const dateEntries: MetadataRoute.Sitemap = [];
  for (const ev of EVENTS) {
    for (const m of MONTHS_2027) {
      const path = `/guide/auspicious-dates/${ev.slug}-${m.slug}-${YEAR}`;
      const url = `${baseUrl}${path}`;
      dateEntries.push({
        url,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: { languages: { en: url } },
      });
    }
  }

  return [...enEntries, ...ruEntries, ...jaEntries, ...koEntries, ...ukEntries, ...dateEntries];
}
