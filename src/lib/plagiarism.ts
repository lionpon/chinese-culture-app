// 反抄袭每日监测(12/30 用户定「密切监控」): 内容库驱动查重。
// 取最近 N 篇已发布文章,抽出独特句做搜索引擎精确匹配(引号全句),命中非本站域名 = 疑似搬运。
// 引擎: Google Custom Search(主, 免费 100 次/天, GSE_API_KEY + GSE_CX) → Bing(备用, 若配了 BING_API_KEY)。
// 两个都未配置时返回 skipped(cron 静默跳过,不报错)。
import { prisma } from "@/lib/db";

const OWN_HOSTS = ["culture-of-china.com", "chineseculture.app"];

interface SearchHit { url?: string; snippet?: string }

async function searchGoogle(q: string): Promise<SearchHit[]> {
  const key = process.env.GSE_API_KEY || "";
  const cx = process.env.GSE_CX || "";
  const r = await fetch(
    `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(key)}&cx=${encodeURIComponent(cx)}&q=${encodeURIComponent(q)}&num=10`,
    { signal: AbortSignal.timeout(20000) },
  );
  if (!r.ok) return [];
  const j = await r.json();
  return (j.items || []).map((it: { link?: string; snippet?: string }) => ({ url: it.link, snippet: it.snippet }));
}

async function searchBing(q: string): Promise<SearchHit[]> {
  const key = process.env.BING_API_KEY || "";
  const r = await fetch(
    `https://api.bing.microsoft.com/v7.0/search?q=${encodeURIComponent(q)}&count=10&mkt=en-US`,
    { headers: { "Ocp-Apim-Subscription-Key": key }, signal: AbortSignal.timeout(20000) },
  );
  if (!r.ok) return [];
  const j = await r.json();
  return (j.webPages?.value || []).map((v: { url?: string; snippet?: string }) => ({ url: v.url, snippet: v.snippet }));
}

export interface PlagiarismHit {
  slug: string;
  url: string;
  snippet: string;
}

/** 从 intro 中挑一句 6-14 词的独特句做精确匹配;兜底用标题 */
function pickPhrase(title: string, intro: string): string {
  const clean = (intro || "").replace(/\s+/g, " ").trim();
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(s => s.split(" ").length >= 6);
  for (const s of sentences.slice(0, 3)) {
    const words = s.split(" ");
    if (words.length >= 6) {
      const chunk = words.slice(0, Math.min(words.length, 14)).join(" ").replace(/[",:;()“”]/g, "").trim();
      if (chunk.split(" ").length >= 6) return chunk;
    }
  }
  return title.trim();
}

export interface PhraseEntry {
  slug: string;
  phrase: string;
  url: string;
}

/** 关键句清单(每周手动查重用): 最近 N 篇的独特句 + 原文链接,零成本无任何 API */
export async function buildPhraseList(limit = 20): Promise<PhraseEntry[]> {
  const articles = await prisma.programmaticArticle.findMany({
    where: { status: "published" },
    select: { slug: true, title: true, intro: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  // 音箱线静态独特句(12/31 加入: 爬虫重点盯梢对象,固定随周检一起查)
  const SPEAKER_PHRASES: PhraseEntry[] = [
    { slug: "speaker-home", phrase: "Ask Your Fortune Out Loud", url: "https://www.culture-of-china.com/speaker" },
    { slug: "speaker-security", phrase: "Six-layer anti-clone: certificate / trial gate / quota gate / rate cooling / DMCA", url: "https://www.culture-of-china.com/speaker/kit" },
    { slug: "speaker-pricing", phrase: "Free trial: 10 calls/day × 7 days; commercial $9.9 / 30 days", url: "https://www.culture-of-china.com/speaker/upgrade" },
  ];
  const seen = new Set<string>(SPEAKER_PHRASES.map(e => e.phrase));
  return [...SPEAKER_PHRASES, ...articles
    .map(a => ({
      slug: a.slug,
      phrase: pickPhrase(a.title, a.intro),
      url: `https://www.culture-of-china.com/insights/${a.slug}`,
    }))
    .filter(e => (seen.has(e.phrase) ? false : (seen.add(e.phrase), true)))
    .slice(0, 20)];
}

export async function runPlagiarismWatch(): Promise<{ checked: number; hits: PlagiarismHit[] } | { skipped: string }> {
  const hasGoogle = !!(process.env.GSE_API_KEY && process.env.GSE_CX);
  const hasBing = !!process.env.BING_API_KEY;
  if (!hasGoogle && !hasBing) return { skipped: "GSE_API_KEY/GSE_CX and BING_API_KEY missing" };

  const articles = await prisma.programmaticArticle.findMany({
    where: { status: "published" },
    select: { slug: true, title: true, intro: true },
    orderBy: { createdAt: "desc" },
    take: 20, // 最近 20 篇(监控最新内容;Bing 免费档 1k 次/月,20 篇/天 = 600/月,余量安全)
  });

  const hits: PlagiarismHit[] = [];
  for (const a of articles) {
    const q = `"${pickPhrase(a.title, a.intro)}"`;
    try {
      const raw = hasGoogle ? await searchGoogle(q) : await searchBing(q);
      const found = raw.filter(v => v.url && !OWN_HOSTS.some(h => v.url!.includes(h)));
      for (const h of found.slice(0, 5)) {
        hits.push({ slug: a.slug, url: h.url || "", snippet: (h.snippet || "").slice(0, 120) });
      }
    } catch { /* 单条失败不中断整轮 */ }
  }
  return { checked: articles.length, hits };
}
