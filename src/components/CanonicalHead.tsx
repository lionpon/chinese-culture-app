import { headers } from "next/headers";
import { BASE_URL } from "@/lib/config";

/**
 * 全站统一 canonical + hreflang 头（2026-11-30，修 GSC「重复网页，用户未选定规范网页」109 条）
 * 单一事实源：页面级 alternates 块已全部移除，canonical/hreflang/RSS 只在这里输出。
 * 路径来源 = middleware 注入的 x-original-path 头（无查询串，防 utm 污染）。
 */
const LOCALES = ["en", "ru", "ja", "ko", "uk"] as const;

export default async function CanonicalHead({ locale }: { locale: string }) {
  const h = await headers();
  const raw = h.get("x-original-path") || "/";
  const bare = raw.length > 1 ? raw.replace(/\/+$/, "") : "/";
  const norm =
    locale === "en"
      ? bare
      : bare.startsWith(`/${locale}`)
        ? bare.slice(locale.length + 1) || "/"
        : bare;
  const canon = `${BASE_URL}${locale === "en" ? "" : `/${locale}`}${norm === "/" ? "" : norm}`;
  const langUrl = (l: string) =>
    `${BASE_URL}${l === "en" ? "" : `/${l}`}${norm === "/" ? "" : norm}`;

  return (
    <>
      <link rel="canonical" href={canon} />
      <link rel="alternate" hrefLang="x-default" href={langUrl("en")} />
      {LOCALES.map((l) => (
        <link key={l} rel="alternate" hrefLang={l} href={langUrl(l)} />
      ))}
      <link type="application/rss+xml" rel="alternate" title="Chinese Culture Studio" href={`${BASE_URL}/api/rss`} />
    </>
  );
}
