// 供生成脚本读取 64 卦数据: 利用 Node 原生 TS 类型剥离(本机 Node 22 已验证可用)。
// 复制 ts 源到临时 .mts(补全扩展名导入)后动态 import,避免手写解析器踩坑。
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

async function loadHexagrams() {
  const dir = path.join(__dirname, ".tmp-ts");
  fs.mkdirSync(dir, { recursive: true });
  let s = fs.readFileSync("D:/chinese culture/project2/src/data/hexagrams.ts", "utf8");
  s = s.replace('from "./hexagram-lines"', 'from "./hexagram-lines.mts"');
  fs.writeFileSync(path.join(dir, "hexagrams.mts"), s);
  fs.copyFileSync("D:/chinese culture/project2/src/data/hexagram-lines.ts", path.join(dir, "hexagram-lines.mts"));
  const mod = await import(pathToFileURL(path.join(dir, "hexagrams.mts")).href);
  return mod.allHexagrams;
}

const contentSrc = fs.readFileSync("D:/chinese culture/project2/src/data/hexagram-content.ts", "utf8");
const namesSrc = fs.readFileSync("D:/chinese culture/project2/src/data/hexagram-names.ts", "utf8");
function extractRecord(text, name) {
  const i = text.indexOf(`export const ${name}`);
  const a = text.indexOf("{", i);
  let depth = 0, e = -1;
  for (let j = a; j < text.length; j++) {
    if (text[j] === "{") depth++;
    if (text[j] === "}") { depth--; if (depth === 0) { e = j; break; } }
  }
  return eval("(" + text.slice(a, e + 1) + ")");
}
const judgmentJa = extractRecord(contentSrc, "judgmentJa");
const judgmentRu = extractRecord(contentSrc, "judgmentRu");
const descriptionJa = extractRecord(contentSrc, "descriptionJa");
const descriptionRu = extractRecord(contentSrc, "descriptionRu");
const nameJa = extractRecord(namesSrc, "hexagramNameJa");
const nameRu = extractRecord(namesSrc, "hexagramNameRu");

module.exports = {
  ready: loadHexagrams().then(hexagrams => ({
    get: (id) => hexagrams.find(h => h.id === id),
    content: (id, lang) => {
      const h = hexagrams.find(x => x.id === id);
      if (lang === "zh") return { name: h.nameZh, judgment: h.judgment, description: h.description };
      if (lang === "en") return { name: h.nameEn, judgment: h.judgmentEn, description: h.descriptionEn };
      if (lang === "ru") return { name: nameRu[id] || h.nameEn, judgment: judgmentRu[id] || h.judgmentEn, description: descriptionRu[id] || h.descriptionEn };
      if (lang === "ja") return { name: nameJa[id] || h.nameEn, judgment: judgmentJa[id] || h.judgmentEn, description: descriptionJa[id] || h.descriptionEn };
      return { name: h.nameEn, judgment: h.judgmentEn, description: h.descriptionEn };
    },
  })),
};
