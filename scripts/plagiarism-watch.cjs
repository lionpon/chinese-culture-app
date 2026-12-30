// 反抄袭监测(内容库驱动) — 与 /api/cron 每日自动监测同源
// 用法: node scripts/plagiarism-watch.cjs
//   有 BING_API_KEY(本地或 Render env): 自动查重并输出疑似搬运清单
//   无 key: 输出关键句清单,供手动粘贴 Google 查重
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
const key = process.env.BING_API_KEY || "";
const OWN_HOSTS = ["culture-of-china.com", "chineseculture.app"];

function pickPhrase(title, intro) {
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

(async () => {
  const articles = await p.programmaticArticle.findMany({
    where: { status: "published" },
    select: { slug: true, title: true, intro: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  console.log(`=== 最近 ${articles.length} 篇已发布文章 ===\n`);
  if (!key) {
    console.log("=== 关键句清单(粘贴到 Google 逐条查,全句匹配非本站 = 实锤) ===\n");
    for (const a of articles) console.log(`- "${pickPhrase(a.title, a.intro)}"\n  原页: https://www.culture-of-china.com/insights/${a.slug}\n`);
    console.log("(设置 BING_API_KEY 后自动查重;免费档申请: Azure 门户 → Bing Search v7 → F0)");
    await p.$disconnect();
    return;
  }
  console.log("=== Bing 自动查重 ===\n");
  let total = 0;
  for (const a of articles) {
    const q = `"${pickPhrase(a.title, a.intro)}"`;
    try {
      const r = await fetch(`https://api.bing.microsoft.com/v7.0/search?q=${encodeURIComponent(q)}&count=10&mkt=en-US`, {
        headers: { "Ocp-Apim-Subscription-Key": key },
      });
      if (!r.ok) { console.log(`? ${a.slug} HTTP ${r.status}`); continue; }
      const j = await r.json();
      const hits = (j.webPages?.value || []).filter(v => v.url && !OWN_HOSTS.some(h => v.url.includes(h)));
      if (hits.length) {
        total += hits.length;
        console.log(`⚠️ ${a.slug} 疑似被搬:`);
        for (const h of hits.slice(0, 5)) console.log(`   ${h.url} — "${(h.snippet || "").slice(0, 80)}"`);
      } else console.log(`✅ ${a.slug} 无匹配`);
    } catch (e) { console.log(`? ${a.slug} 查询失败: ${e.message}`); }
  }
  console.log(`\n合计疑似搬运 ${total} 条;处置流程见 PIRACY_LEDGER.md(存证→DMCA→搜索移除→Lumen 备案)。`);
  await p.$disconnect();
})().catch(e => { console.error(e); process.exit(1); });
