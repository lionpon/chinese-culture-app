// 生肖页 FAQ 区块 + FAQPage schema（SEO 富摘要钩子）—— 问答由四语模板 + 现有 native 数据组合而成
import { goatFortunes, type Lang } from "@/data/goat-2027";
import { FAQSchema } from "@/components/JsonLd";

const Q: Record<Lang, string[]> = {
  en: ["What are my lucky colors in 2027?", "Which months are luckiest for me in 2027?", "Which zodiac signs am I most compatible with in 2027?", "What should I know about Taisui in 2027?"],
  ru: ["Какие у меня счастливые цвета в 2027?", "Какие месяцы для меня самые удачные в 2027?", "С какими знаками я совместим в 2027?", "Что мне нужно знать о Тай-Суй в 2027?"],
  ja: ["2027年のラッキーカラーは？", "2027年に最も運が良い月は？", "2027年に相性の良い干支は？", "2027年の太歳について知っておくべきことは？"],
  uk: ["Які в мене щасливі кольори у 2027?", "Які місяці для мене найвдаліші у 2027?", "З якими знаками я сумісний у 2027?", "Що мені знати про Тай-Суй у 2027?"],
};

const TaisuiGeneric: Record<Lang, string> = {
  en: "You are not one of the four Taisui signs this year, so no special precautions are needed. Simply lean on your lucky months and colors above.",
  ru: "Вы не входите в четыре знака Тай-Суй этого года — особых мер не требуется. Опирайтесь на удачные месяцы и цвета выше.",
  ja: "今年、あなたは四つの太歳の干支ではないため、特別な注意は不要です。上記のラッキー月と色を味方にしましょう。",
  uk: "Ви не належите до чотирьох знаків Тай-Суй цього року — особливих застережень не потрібно. Спирайтеся на вдалі місяці й кольори вище.",
};

export default function GoatFaq({ animal, l }: { animal: string; l: Lang }) {
  const f = goatFortunes[animal];
  if (!f) return null;
  const answers = [
    f.luckyColor[l] || f.luckyColor.en,
    f.luckyMonths[l] || f.luckyMonths.en,
    `${f.compatible[l] || f.compatible.en} · ${f.avoid[l] || f.avoid.en}`,
    f.taisui[l] || TaisuiGeneric[l],
  ];
  const faqs = Q[l].map((q, i) => ({ question: q, answer: answers[i] }));

  return (
    <>
      <details className="rounded-xl border p-4 mb-6 cursor-pointer" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
        <summary className="text-sm font-semibold select-none" style={{ color: "var(--text-primary)" }}>FAQ</summary>
        <div className="mt-3 space-y-3">
          {faqs.map((fq, i) => (
            <div key={i}>
              <p className="text-sm font-medium" style={{ color: "var(--gold)" }}>{fq.question}</p>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-body)" }}>{fq.answer}</p>
            </div>
          ))}
        </div>
      </details>
      <FAQSchema questions={faqs} />
    </>
  );
}
