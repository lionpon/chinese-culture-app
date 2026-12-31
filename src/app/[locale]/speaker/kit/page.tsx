import type { Metadata } from "next";
import { Link } from "@/navigation";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import SpeakerLangPills from "@/components/SpeakerLangPills";
import { resolveSpeakerLang, kitPage as copy } from "@/lib/speaker-i18n";

export const metadata: Metadata = {
  title: "Speaker Kit — Self-Host Your Voice Skill",
  description: "Skill skeleton, capability list and deployment steps to run Chinese Culture Studio on your own Alexa or Google Assistant skill.",
  robots: "noindex",
};

export const dynamic = "force-dynamic";

export default function SpeakerKitPage({ params, searchParams }: { params: { locale: string }; searchParams: { lang?: string } }) {
  const lang = resolveSpeakerLang(searchParams.lang, params.locale);
  const t = copy[lang];

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-8">
      <AnalyticsTracker />
      <h1 className="text-2xl sm:text-3xl font-bold mb-3" style={{ color: "var(--text-primary)" }}>{t.h1}</h1>
      <SpeakerLangPills current={lang} pathname="/speaker/kit" />
      <a href="/api/speaker-kit-download" className="inline-block btn-primary px-5 py-3 rounded-xl text-sm font-semibold mb-4" style={{ minHeight: "2.5rem" }}>{t.downloadBtn}</a>
      <p className="text-sm mb-3" style={{ color: "var(--text-muted)" }}>{t.intro}</p>
      <p className="text-sm mb-4" style={{ color: "var(--gold)" }}>💬 {t.botHint}</p>
      <div className="rounded-xl border p-3 mb-6 text-center" style={{ borderColor: "var(--gold)", backgroundColor: "var(--gold-subtle)" }}>
        <p className="text-sm font-bold" style={{ color: "var(--gold)" }}>{t.banner}</p>
      </div>

      <section className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">{t.s1Title}</h2>
        <ul className="space-y-2 text-sm t-body list-disc list-inside">
          <li>{t.s1a} <code className="bg-chip px-1 rounded">GET https://www.culture-of-china.com/api/manifest</code></li>
          <li>{t.s1b} <code className="bg-chip px-1 rounded">POST /api/command</code> {t.s1c} <code className="bg-chip px-1 rounded">Authorization: Bearer YOUR_TOKEN</code>{t.s1d} <code className="bg-chip px-1 rounded">{`{ "capability": "daily_hexagram", "lang": "en" }`}</code></li>
        </ul>
      </section>

      <section className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">{t.s2Title}</h2>
        <pre className="text-xs p-3 rounded-lg overflow-x-auto" style={{ backgroundColor: "var(--bg-deep)", color: "var(--text-body)", border: "1px solid var(--border-subtle)" }}>{`export async function onIntent(intent, slots, deviceLang) {
  const map = {
    DailyHexagram:  { capability: "daily_hexagram" },
    Divination:     { capability: "divination", args: { question: slots.question } },
    ZodiacFortune:  { capability: "zodiac_fortune", args: { animal: slots.animal } },
    LuckyDate:      { capability: "auspicious_date", args: { date: slots.date, event: slots.event } },
  };
  const cfg = map[intent];
  if (!cfg) return "I can cast hexagrams, check dates and zodiac fortunes.";
  const r = await fetch("https://www.culture-of-china.com/api/command", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + process.env.CHANNEL_TOKEN },
    body: JSON.stringify({ ...cfg, lang: deviceLang || "en" }),
  });
  const j = await r.json();
  return j.reply; // plain text -> convert to SSML for speech
}`}</pre>
      </section>

      <section className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">{t.s25Title}</h2>
        <p className="text-sm t-body">{t.s25p}</p>
        <ul className="space-y-1 text-sm t-gold list-disc list-inside mt-2">
          <li>Chinese Fortune</li>
          <li>Chinese Culture</li>
          <li>Fortune of China</li>
        </ul>
        <p className="text-xs t-muted mt-2">{t.namingRules}</p>
      </section>

      <section className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">{t.s3Title}</h2>
        <ul className="space-y-1 text-sm list-disc list-inside">
          <li><a className="underline t-gold" href="https://github.com/lionpon/chinese-culture-app/blob/master/docs/speaker-kit/INSTALL-zh.md" target="_blank" rel="noopener noreferrer">中文</a></li>
          <li><a className="underline t-gold" href="https://github.com/lionpon/chinese-culture-app/blob/master/docs/speaker-kit/INSTALL-en.md" target="_blank" rel="noopener noreferrer">English</a></li>
          <li><a className="underline t-gold" href="https://github.com/lionpon/chinese-culture-app/blob/master/docs/speaker-kit/INSTALL-ru.md" target="_blank" rel="noopener noreferrer">Русский</a></li>
          <li><a className="underline t-gold" href="https://github.com/lionpon/chinese-culture-app/blob/master/docs/speaker-kit/INSTALL-ja.md" target="_blank" rel="noopener noreferrer">日本語</a></li>
          <li><a className="underline t-gold" href="https://github.com/lionpon/chinese-culture-app/blob/master/docs/speaker-kit/INSTALL-uk.md" target="_blank" rel="noopener noreferrer">Українська</a></li>
        </ul>
      </section>

      <section className="card-classic p-4 sm:p-6 mb-8">
        <h2 className="text-sm font-semibold t-body mb-3">{t.s4Title}</h2>
        <ol className="space-y-2 text-sm t-body list-decimal list-inside">
          {t.steps.map(s => <li key={s}>{s}</li>)}
        </ol>
        <p className="text-xs t-muted mt-3">{t.compliance}</p>
      </section>

      <p className="text-center text-sm mb-2">{t.support} <span className="t-gold">contact@culture-of-china.com</span></p>
      <p className="text-center text-sm mb-8"><Link href={{ pathname: "/speaker", query: { lang } }} className="underline t-gold">{t.back}</Link></p>
    </div>
  );
}
