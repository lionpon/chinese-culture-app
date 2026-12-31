import type { Metadata } from "next";
import { Link } from "@/navigation";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import GuideCTA from "@/components/GuideCTA";
import SpeakerLangPills from "@/components/SpeakerLangPills";
import { resolveSpeakerLang, speakerPage as copy } from "@/lib/speaker-i18n";

export const metadata: Metadata = {
  title: "Smart Speaker Skill — Ask Your Fortune Out Loud",
  description: "Use Chinese Culture Studio on Alexa or Google Assistant: daily hexagram, auspicious dates, zodiac fortunes, and New Year greetings — spoken in your language.",
  alternates: { canonical: "https://www.culture-of-china.com/speaker" },
};

export const dynamic = "force-dynamic";

const CAP_SAMPLES = [
  "“today's hexagram”",
  "“cast a hexagram about my job”",
  "“my zodiac fortune for 2027”",
  "“what sign is 1990-05-20?”",
  "“is 2027-06-15 good for a wedding?”",
  "“a new year blessing for my friend”",
  "“what is Lantern Festival?”",
  "“where do I get a Chinese name?”",
  "“give me a Chinese name”",
];

const CAP_ICONS = ["🔮", "⚖️", "🐐", "🎂", "📅", "🧧", "🏮", "🧭", "✨"];

export default function SpeakerPage({ params, searchParams }: { params: { locale: string }; searchParams: { lang?: string } }) {
  const lang = resolveSpeakerLang(searchParams.lang, params.locale);
  const t = copy[lang];

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-8">
      <AnalyticsTracker />
      <header className="text-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>{t.h1}</h1>
        <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>{t.sub}</p>
        <SpeakerLangPills current={lang} pathname="/speaker" />
      </header>

      <section className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">{t.howPlays}</h2>
        <div className="space-y-2 text-sm">
          <p className="t-body">{t.demo1u}</p>
          <p className="t-muted">{t.demo1s}</p>
          <p className="t-body">{t.demo2u}</p>
          <p className="t-muted">{t.demo2s}</p>
        </div>
      </section>

      <section className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">{t.capsTitle}</h2>
        <div className="grid sm:grid-cols-3 gap-2">
          {CAP_ICONS.map((icon, i) => (
            <div key={t.caps[i]} className="rounded-lg border p-2" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}>
              <p className="text-xs font-semibold t-body">{icon} {t.caps[i]}</p>
              <p className="text-[10px] t-muted">{CAP_SAMPLES[i]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">{t.waysTitle}</h2>
        <div className="space-y-3 text-sm">
          <div className="rounded-lg border p-3" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
            <p className="font-semibold t-gold mb-1">{t.aTitle}</p>
            <p className="t-body">{t.aBody1}<Link href={{ pathname: "/speaker/kit", query: { lang } }} className="underline t-gold">{t.aLink}</Link>{t.aBody2}</p>
          </div>
          <div className="rounded-lg border p-3" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
            <p className="font-semibold t-gold mb-1">{t.bTitle}</p>
            <p className="t-body">{t.bBody}<span className="t-muted">{t.bNote}</span></p>
          </div>
        </div>
      </section>

      <section className="card-classic p-4 sm:p-6 mb-8">
        <h2 className="text-sm font-semibold t-body mb-2">{t.tokenTitle}</h2>
        <p className="text-sm t-body">{t.tokenBody1}<span className="t-gold">contact@culture-of-china.com</span>{t.tokenBody2} <Link href={{ pathname: "/speaker/upgrade", query: { lang } }} className="underline t-gold">{t.upgradeLink}</Link>.</p>
      </section>

      <p className="text-center text-xs mb-8" style={{ color: "var(--text-muted)" }}>{t.support} <span className="t-gold">contact@culture-of-china.com</span></p>
      <p className="text-center text-sm mb-8" style={{ color: "var(--gold)" }}>💬 {t.botHint}</p>

      <GuideCTA href="/goat-2027" service="divination" />
    </div>
  );
}
