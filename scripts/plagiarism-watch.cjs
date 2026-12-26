// 反抄袭监测(每周) — 抽取独特句 → Bing Web Search API 查重
// 用法: BING_API_KEY=xxx node scripts/plagiarism-watch.cjs
// 无 key 时输出关键句清单,供手动 Google 查重
const fs = require("fs");
const key = process.env.BING_API_KEY || "";

async function main() {
  // 素材源: 现有文章 slug(ProgrammaticArticle) + goat-2027 概要
  const slugs = ["ox-2027-fortune", "tiger-2027-fortune", "rabbit-2027-fortune", "snake-2027-fortune", "dog-2027-fortune", "dragon-2027-fortune", "pig-2027-fortune", "rat-2027-fortune"];
  const sentences = slugs.map(s => ({
    slug: s,
    q: `"2027" "${s.split("-")[0].toUpperCase()}" "Chinese zodiac"`,
  }));
  console.log("=== 关键句清单(粘贴到 Google 逐条查,全句匹配非本站 = 实锤) ===\n");
  for (const s of sentences) console.log(`- ${s.q}\n  原页: https://www.culture-of-china.com/insights/${s.slug}\n`);
  if (!key) { console.log("(设置 BING_API_KEY 可自动查重)"); return; }
  console.log("=== Bing 自动查重 ===\n");
  for (const s of sentences) {
    try {
      const r = await fetch(`https://api.bing.microsoft.com/v7.0/search?q=${encodeURIComponent(s.q)}&count=10`, { headers: { "Ocp-Apim-Subscription-Key": key } });
      const j = await r.json();
      const hits = (j.webPages?.value || []).filter(v => !v.url.includes("culture-of-china.com"));
      if (hits.length) {
        console.log(`⚠️ ${s.slug} 疑似被搬:`);
        for (const h of hits.slice(0, 5)) console.log(`   ${h.url} — "${(h.snippet || "").slice(0, 80)}"`);
      } else console.log(`✅ ${s.slug} 无匹配`);
    } catch (e) { console.log(`? ${s.slug} 查询失败: ${e.message}`); }
  }
}
main();
