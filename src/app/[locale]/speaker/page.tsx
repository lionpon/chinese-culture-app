import type { Metadata } from "next";
import { Link } from "@/navigation";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import GuideCTA from "@/components/GuideCTA";

export const metadata: Metadata = {
  title: "Smart Speaker Skill — Ask Your Fortune Out Loud",
  description: "Use Chinese Culture Studio on Alexa or Google Assistant: daily hexagram, auspicious dates, zodiac fortunes, and New Year greetings — spoken in your language.",
  alternates: { canonical: "https://www.culture-of-china.com/speaker" },
};

const CAPS = [
  { icon: "🔮", name: "Daily Hexagram", sample: "“today&apos;s hexagram”" },
  { icon: "⚖️", name: "I Ching Divination", sample: "“cast a hexagram about my job”" },
  { icon: "🐐", name: "Zodiac Fortune", sample: "“my zodiac fortune for 2027”" },
  { icon: "🎂", name: "Zodiac by Birthdate", sample: "“what sign is 1990-05-20?”" },
  { icon: "📅", name: "Auspicious Dates", sample: "“is 2027-06-15 good for a wedding?”" },
  { icon: "🧧", name: "New Year Greetings", sample: "“a new year blessing for my friend”" },
  { icon: "🏮", name: "Festival Customs", sample: "“what is Lantern Festival?”" },
  { icon: "🧭", name: "Site Guide", sample: "“where do I get a Chinese name?”" },
  { icon: "✨", name: "Name Entry", sample: "“give me a Chinese name”" },
];

export default function SpeakerPage() {
  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-8">
      <AnalyticsTracker />
      <header className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>🎙️ Ask Your Fortune Out Loud</h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>Chinese Culture Studio on Alexa & Google Assistant — the daily hexagram, lucky dates and zodiac fortunes, spoken in your language.</p>
      </header>

      <section className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">How it plays</h2>
        <div className="space-y-2 text-sm">
          <p className="t-body">You: <span className="t-gold">“Alexa, open Chinese Culture — today&apos;s hexagram”</span></p>
          <p className="t-muted">Speaker: “Today&apos;s hexagram: Wind over Heaven. Judgment: Success. Image: the noble person refines inner virtue…”</p>
          <p className="t-body">You: <span className="t-gold">“Is 2027-06-15 good for a wedding?”</span></p>
          <p className="t-muted">Speaker: “An ordinary day for weddings — June 7 scores 92, a true auspicious day…”</p>
        </div>
      </section>

      <section className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">9 voice capabilities</h2>
        <div className="grid sm:grid-cols-3 gap-2">
          {CAPS.map(c => (
            <div key={c.name} className="rounded-lg border p-2" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}>
              <p className="text-xs font-semibold t-body">{c.icon} {c.name}</p>
              <p className="text-[10px] t-muted">{c.sample}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">Two ways to enable</h2>
        <div className="space-y-3 text-sm">
          <div className="rounded-lg border p-3" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
            <p className="font-semibold t-gold mb-1">A · Bring your own skill</p>
            <p className="t-body">Register a free Alexa or Google developer account, take our <Link href="/speaker/kit" className="underline t-gold">speaker kit</Link> (skill skeleton + capability list + your own API token), deploy, done. Free 100 calls/day per user; commercial $9.9/month.</p>
          </div>
          <div className="rounded-lg border p-3" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
            <p className="font-semibold t-gold mb-1">B · Official skill</p>
            <p className="t-body">We will publish an official skill in the store — enable it with one tap, zero setup. <span className="t-muted">(In preparation.)</span></p>
          </div>
        </div>
      </section>

      <section className="card-classic p-4 sm:p-6 mb-8">
        <h2 className="text-sm font-semibold t-body mb-2">Get your token</h2>
        <p className="text-sm t-body">For the self-hosted path, write to <span className="t-gold">contact@culture-of-china.com</span> with your name and intended use — we will issue your dedicated token (stored hashed; shown to you once). Commercial users upgrade at <Link href="/speaker/upgrade" className="underline t-gold">/speaker/upgrade</Link>.</p>
      </section>

      <p className="text-center text-xs mb-8" style={{ color: "var(--text-muted)" }}>Support: <span className="t-gold">contact@culture-of-china.com</span></p>

      <GuideCTA href="/goat-2027" service="divination" />
    </div>
  );
}
