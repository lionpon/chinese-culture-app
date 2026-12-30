// 反抄袭每日监测(12/30 用户定「密切监控」): 内容库驱动查重。
// 取最近 N 篇已发布文章,抽出独特句做 Bing 精确匹配(引号全句),命中非本站域名 = 疑似搬运。
// 无 BING_API_KEY 时返回 skipped(cron 静默跳过,不报错)。
import { prisma } from "@/lib/db";

const OWN_HOSTS = ["culture-of-china.com", "chineseculture.app"];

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

export async function runPlagiarismWatch(): Promise<{ checked: number; hits: PlagiarismHit[] } | { skipped: string }> {
  const key = process.env.BING_API_KEY || "";
  if (!key) return { skipped: "BING_API_KEY missing" };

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
      const r = await fetch(`https://api.bing.microsoft.com/v7.0/search?q=${encodeURIComponent(q)}&count=10&mkt=en-US`, {
        headers: { "Ocp-Apim-Subscription-Key": key },
      });
      if (!r.ok) continue;
      const j = await r.json();
      const found = (j.webPages?.value || []).filter((v: { url?: string }) => v.url && !OWN_HOSTS.some(h => v.url!.includes(h)));
      for (const h of found.slice(0, 5)) {
        hits.push({ slug: a.slug, url: h.url || "", snippet: (h.snippet || "").slice(0, 120) });
      }
    } catch { /* 单条失败不中断整轮 */ }
  }
  return { checked: articles.length, hits };
}
