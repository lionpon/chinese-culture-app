import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Link } from "@/navigation";
import { FAQSchema } from "@/components/JsonLd";
import GuideCTA from "@/components/GuideCTA";

type Props = { params: { locale: string; slug: string } };

interface ArticleRow {
  slug: string; type: string; title: string; metaDesc: string;
  intro: string; sections: string; faqs: string; createdAt: Date;
}

async function getArticle(slug: string): Promise<ArticleRow | null> {
  const rows = await prisma.$queryRawUnsafe<ArticleRow[]>(
    `SELECT slug, type, title, "metaDesc", intro, sections, faqs, "createdAt"
     FROM "ProgrammaticArticle" WHERE slug = $1 AND status='published' LIMIT 1`,
    slug
  );
  return rows[0] || null;
}

// 2026-12-06 blog 收录修复：运行时缓存兜底（实例内 1h，消除每请求 DB 查询；构建期静态化未生效时靠它）
import { unstable_cache } from "next/cache";
const getArticleCached = unstable_cache(
  async (slug: string) => getArticle(slug),
  ["insights-article"],
  { revalidate: 3600 }
);

// 2026-12-06 blog 收录修复：强制动态渲染——静态化会与布局 CanonicalHead 的 headers() 冲突
// （DYNAMIC_SERVER_USAGE 500）。慢页问题由下方 unstable_cache（1h）解决。
export const dynamic = "force-dynamic";

const SIBLINGS: { slug: string; label: string }[] = [
  { slug: "rat-2027-fortune", label: "Rat 2027 Fortune" },
  { slug: "dragon-2027-fortune", label: "Dragon 2027 Fortune" },
  { slug: "pig-2027-fortune", label: "Pig 2027 Fortune" },
  { slug: "dog-2027-fortune", label: "Dog 2027 Fortune" },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getArticleCached(params.slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.metaDesc,
    robots: "index, follow",
      };
}

export default async function InsightArticlePage({ params }: Props) {
  const a = await getArticleCached(params.slug);
  if (!a) notFound();
  const sections = JSON.parse(a.sections) as { h: string; p: string[] }[];
  const faqs = JSON.parse(a.faqs) as { q: string; a: string }[];
  const introParas = a.intro.split(/\n\s*\n/).filter(Boolean);

  return (
    <article className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-10">
      <h1 className="text-2xl sm:text-3xl font-bold leading-snug mb-3">{a.title}</h1>
      {/* GEO 直接回答段：AI 引擎摘引用用，首屏可见 */}
      <div className="space-y-3 mb-6">
        {introParas.map((p, i) => (
          <p key={i} className="text-[15px] sm:text-base leading-relaxed text-stone-700">{p}</p>
        ))}
      </div>

      {sections.map((s, i) => (
        <section key={i} className="mb-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-2">{s.h}</h2>
          {s.p.map((p, j) => (
            <p key={j} className="text-[15px] sm:text-base leading-relaxed text-stone-700 mb-2">{p}</p>
          ))}
        </section>
      ))}

      {/* 内链 + 转化入口 */}
      <div className="not-prose my-6 p-4 rounded-xl" style={{ border: "1px solid var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
        <p className="text-sm font-semibold mb-2">Go deeper with the live tools</p>
        <ul className="space-y-1.5 text-sm list-disc list-inside">
          <li><Link href="/tools/lunar-calendar">Convert any date to the lunar calendar</Link></li>
          <li><Link href="/calendar">Check the auspicious rating of your chosen day</Link></li>
          <li><Link href="/naming">Get 5 personalized names from your birth chart</Link></li>
        </ul>
      </div>

      {/* 12/6 blog 收录修复：四篇运势文章互链（消除孤岛，供 Google 自然发现） */}
      <div className="not-prose my-6">
        <p className="text-sm font-semibold mb-2">More 2027 fortune readings</p>
        <ul className="space-y-1 text-sm list-disc list-inside">
          {SIBLINGS.filter((s) => s.slug !== params.slug).map((s) => (
            <li key={s.slug}><Link href={`/insights/${s.slug}`}>{s.label}</Link></li>
          ))}
        </ul>
      </div>

      <details className="card-classic p-4 mb-6 cursor-pointer group">
        <summary className="text-sm font-semibold select-none">Frequently asked questions</summary>
        <div className="mt-3 space-y-3">
          {faqs.map((f, i) => (
            <div key={i}>
              <p className="text-sm font-medium">{f.q}</p>
              <p className="text-sm text-stone-600 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </details>

      {params.slug.match(/^([a-z]+)-2027-fortune$/) && (
        <div className="not-prose my-6 p-4 rounded-xl" style={{ border: "1px solid var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
          <p className="text-sm font-semibold mb-1" style={{ color: "var(--gold)" }}>🐐 Year of the Goat 2027 — month-by-month</p>
          <p className="text-sm"><Link href={"/goat-2027/" + params.slug.split("-")[0]} className="underline" style={{ color: "var(--gold)" }}>See your sign&apos;s fortune for all 12 months →</Link></p>
        </div>
      )}

      <GuideCTA href="/calendar" service="calendar" />

      <p className="text-xs text-stone-400 mt-6">For entertainment purposes only. Dates and readings are computed from the traditional Chinese almanac and zodiac tradition.</p>
      <FAQSchema questions={faqs.map(f => ({ question: f.q, answer: f.a }))} />
    </article>
  );
}
