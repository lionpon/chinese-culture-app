// AI 生成「今日应用」解读(12/30 用户定): 64 卦 × 4 语言(中/英/俄/日),每卦工作+生活各一段
// 用法: node scripts/gen-hexagram-applications.cjs <startId> <endId>   # 1 64 全量; 断点续跑自动跳过已完成
const fs = require("fs");
const env = fs.readFileSync("D:/chinese culture/project2/.env.local", "utf8");
const KEY = env.match(/^OPENROUTER_API_KEY=(.+)$/m)?.[1]?.trim();
if (!KEY) { console.error("OPENROUTER_API_KEY missing"); process.exit(1); }

const hexagramsLoader = require("./hexagrams-load.cjs");
const MODELS = ["deepseek/deepseek-chat", "qwen/qwen-2.5-72b-instruct"];
const OUT = "D:/chinese culture/project2/src/data/hexagram-applications.ts";

// 已有进度(断点续跑)
let existing = {};
if (fs.existsSync(OUT)) {
  const m = fs.readFileSync(OUT, "utf8").match(/export const hexagramApplications[^=]*= (\{[\s\S]*\n\})/);
  if (m) { try { existing = eval("(" + m[1] + ")"); } catch { existing = {}; } } // 数字键未加引号,须 eval 而非 JSON.parse
}

const PROMPTS = {
  zh: (c) => `你是易经生活化解读专家。基于下面卦象的经典文本,写「今日应用」两段:一段联系工作,一段联系生活。要求:忠实卦义不编造,只做现实桥接;每段1-2句,共不超过60字;语气平和实用,不喊口号。只输出JSON,不要其他文字:{"work":"...","life":"..."}\n\n卦名:${c.name}\n卦辞:${c.judgment}\n卦义:${c.description}`,
  en: (c) => `You are an I Ching practical interpreter. Based on the classical text below, write two short "Today's application" lines: one for work, one for daily life. Stay faithful to the hexagram's meaning, only bridge it to reality. Each line 1-2 sentences, max 50 words total. Calm, practical tone. Output ONLY JSON: {"work":"...","life":"..."}\n\nHexagram: ${c.name}\nJudgment: ${c.judgment}\nMeaning: ${c.description}`,
  ru: (c) => `Ты — практический толкователь И-Цзин. На основе классического текста ниже напиши две короткие строки «Применение сегодня»: одну для работы, одну для повседневной жизни. Не искажай смысл гексаграммы, только соедини с реальностью. Каждая строка 1-2 предложения, всего до 50 слов. Спокойный практичный тон. Выведи ТОЛЬКО JSON: {"work":"...","life":"..."}\n\nГексаграмма: ${c.name}\nСуждение: ${c.judgment}\nСмысл: ${c.description}`,
  ja: (c) => `あなたは易経の実践的解釈者です。下記の古典テキストに基づき、「今日の応用」を2行書いてください:仕事への応用と生活への応用。卦の意味を曲げず、現実への橋渡しだけを。各行1〜2文、合計50語以内。穏やかで実用的な語調。JSONのみ出力:{"work":"...","life":"..."}\n\n卦:${c.name}\n卦辞:${c.judgment}\n意味:${c.description}`,
};

async function gen(modelChain, prompt) {
  let lastErr = null;
  for (const model of modelChain) {
    try {
      const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
        body: JSON.stringify({
          model,
          max_tokens: 300,
          temperature: 0.7,
          messages: [{ role: "user", content: prompt }],
        }),
        signal: AbortSignal.timeout(60000),
      });
      const j = await r.json();
      const text = j.choices?.[0]?.message?.content;
      if (text) return text;
      lastErr = new Error("empty");
    } catch (e) { lastErr = e; }
  }
  throw lastErr;
}

function parseJson(text) {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("no json in: " + text.slice(0, 80));
  const obj = JSON.parse(m[0]);
  if (typeof obj.work !== "string" || typeof obj.life !== "string") throw new Error("bad fields");
  return { work: obj.work.trim(), life: obj.life.trim() };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const hexagrams = await hexagramsLoader.ready;
  const [a, b] = process.argv.slice(2).map(Number);
  const start = a || 1, end = b || 64;
  let done = 0, fail = 0;
  for (let id = start; id <= end; id++) {
    const h = hexagrams.get(id);
    for (const lang of ["zh", "en", "ru", "ja"]) {
      if (existing[id]?.[lang]) { done++; continue; }
      const c = hexagrams.content(id, lang);
      try {
        const text = await gen(MODELS, PROMPTS[lang](c));
        const parsed = parseJson(text);
        existing[id] = existing[id] || {};
        existing[id][lang] = parsed;
        done++;
        process.stdout.write(`#${id} ${lang} OK  `);
      } catch (e) {
        fail++;
        process.stdout.write(`#${id} ${lang} FAIL ${String(e.message).slice(0, 40)}  `);
        await sleep(2000);
      }
      await sleep(400);
    }
    console.log(`(hexagram ${id}/${end})`);
    // 每 8 卦落盘一次
    if (id % 8 === 0 || id === end) {
      const keys = Object.keys(existing).map(Number).sort((x, y) => x - y);
      const body = keys.map(k => {
        const e = existing[k];
        const langs = ["zh", "en", "ru", "ja"].map(l => `    ${l}: { work: ${JSON.stringify(e[l]?.work || "")}, life: ${JSON.stringify(e[l]?.life || "")} }`).join(",\n");
        return `  ${k}: {\n${langs}\n  }`;
      }).join(",\n");
      fs.writeFileSync(OUT, `// AI 生成的「今日应用」解读(12/30): 64 卦 × 4 语言(中/英/俄/日),每卦工作/生活各一段。\n// 生成于 scripts/gen-hexagram-applications.cjs,可人工审校后直接改本文件。\nexport interface HexagramApplication { work: string; life: string }\n\nexport const hexagramApplications: Record<number, Record<"zh" | "en" | "ru" | "ja", HexagramApplication>> = {\n${body}\n};\n`, "utf8");
      console.log(`已落盘 ${keys.length} 卦`);
    }
  }
  console.log(`完成: 成功 ${done}, 失败 ${fail}`);
})();
