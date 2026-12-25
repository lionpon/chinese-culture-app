"use client";
import { useState } from "react";
import { useLocale } from "next-intl";
import { cnyGreetings } from "@/data/cny-greetings";
import AnalyticsTracker from "@/components/AnalyticsTracker";

const ui: Record<string, Record<string, string>> = {
  en: { title: "CNY Greeting Generator", sub: "Pick a relationship — get a classic Chinese New Year greeting with pinyin and meaning. Copy, paste, share.", pick: "Who is it for?", copy: "Copy", copied: "Copied!", hint: "Greetings shown in Simplified Chinese with pinyin and English meaning." },
  ru: { title: "Генератор новогодних поздравлений", sub: "Выберите адресата — получите классическое поздравление с пиньинем и переводом.", pick: "Для кого?", copy: "Копировать", copied: "Скопировано!", hint: "Поздравления приведены с пиньинем и переводом." },
  ja: { title: "新年の挨拶ジェネレーター", sub: "相手を選ぶと、ピンインと意味付きの定番の新年の挨拶が表示されます。", pick: "誰に送りますか？", copy: "コピー", copied: "コピーしました！", hint: "挨拶は簡体字・ピンイン・意味付きです。" },
  uk: { title: "Генератор новорічних привітань", sub: "Оберіть адресата — отримайте класичне привітання з піньїнем і перекладом.", pick: "Для кого?", copy: "Копіювати", copied: "Скопійовано!", hint: "Привітання подано з піньїнем і перекладом." },
};

export default function CnyGreetingPage() {
  const [rel, setRel] = useState<string>("friend");
  const [copied, setCopied] = useState<string | null>(null);
  const locale = useLocale();
  const t = ui[locale] || ui.en;
  const relList = Object.entries(cnyGreetings);

  const copy = async (zh: string, pinyin: string, en: string) => {
    try {
      await navigator.clipboard.writeText(`${zh}\n${pinyin}\n${en}`);
      setCopied(zh);
      setTimeout(() => setCopied(null), 2000);
    } catch { setCopied(null); }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <AnalyticsTracker />
      <header className="text-center py-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>🧧 {t.title}</h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>{t.sub}</p>
      </header>

      <p className="text-sm font-semibold mb-2" style={{ color: "var(--gold)" }}>{t.pick}</p>
      <div className="flex flex-wrap gap-2 mb-6">
        {relList.map(([key, g]) => (
          <button key={key} onClick={() => setRel(key)} className="px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors"
            style={{ minHeight: "2.5rem", backgroundColor: rel === key ? "var(--gold-subtle)" : "var(--bg-surface)", color: rel === key ? "var(--gold)" : "var(--text-muted)", border: "1px solid var(--border-medium)" }}>
            {g.label}
          </button>
        ))}
      </div>

      <div className="space-y-3 mb-8">
        {cnyGreetings[rel].items.map(g => (
          <div key={g.zh} className="rounded-xl border p-4" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
            <p className="text-lg font-bold mb-1" style={{ color: "var(--text-primary)" }}>{g.zh}</p>
            <p className="text-xs italic mb-1" style={{ color: "var(--gold)" }}>{g.pinyin}</p>
            <p className="text-xs leading-relaxed mb-2" style={{ color: "var(--text-muted)" }}>{g.en}</p>
            <button onClick={() => copy(g.zh, g.pinyin, g.en)} className="text-xs px-3 py-1.5 rounded-lg" style={{ minHeight: "2.5rem", backgroundColor: "var(--gold-subtle)", color: "var(--gold)" }}>
              {copied === g.zh ? t.copied : t.copy}
            </button>
          </div>
        ))}
      </div>

      <p className="text-center text-[10px] mb-8" style={{ color: "var(--text-muted)" }}>{t.hint}</p>
    </div>
  );
}
