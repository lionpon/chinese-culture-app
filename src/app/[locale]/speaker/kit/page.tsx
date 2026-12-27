import type { Metadata } from "next";
import { Link } from "@/navigation";
import AnalyticsTracker from "@/components/AnalyticsTracker";

export const metadata: Metadata = {
  title: "Speaker Kit — Self-Host Your Voice Skill",
  description: "Skill skeleton, capability list and deployment steps to run Chinese Culture Studio on your own Alexa or Google Assistant skill.",
  robots: "noindex",
};

export default function SpeakerKitPage() {
  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-8">
      <AnalyticsTracker />
      <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>📦 Speaker Kit</h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>Everything you need to run the skill on your own developer account. Full guide also at <span className="t-gold">docs/speaker-kit</span> in the public repo.</p>

      <section className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">1 · API endpoints</h2>
        <ul className="space-y-2 text-sm t-body list-disc list-inside">
          <li>Capabilities: <code className="bg-chip px-1 rounded">GET https://www.culture-of-china.com/api/manifest</code></li>
          <li>Execute: <code className="bg-chip px-1 rounded">POST /api/command</code> with header <code className="bg-chip px-1 rounded">Authorization: Bearer YOUR_TOKEN</code>, body <code className="bg-chip px-1 rounded">{`{ "capability": "daily_hexagram", "lang": "en" }`}</code></li>
        </ul>
      </section>

      <section className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">2 · Webhook skeleton (Node.js)</h2>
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

      <section className="card-classic p-4 sm:p-6 mb-8">
        <h2 className="text-sm font-semibold t-body mb-3">3 · Deploy steps</h2>
        <ol className="space-y-2 text-sm t-body list-decimal list-inside">
          <li>Register at developer.amazon.com (Alexa) or console.actions.google.com (Google)</li>
          <li>Create a custom skill, point its backend to the webhook above</li>
          <li>Get your token from contact@culture-of-china.com (free 100 calls/day; commercial $9.9/month, 2,000/day)</li>
          <li>Note in the skill description: entertainment & cultural learning, AI assistant</li>
          <li>OTA: capability logic runs server-side — most upgrades need no client change; check GET /api/speaker-version in your skill startup logs</li>
          <li>Submit for certification, then ask your speaker 🎙️</li>
        </ol>
        <p className="text-xs t-muted mt-3">Skill-side compliance (platform policies) is the skill owner&apos;s responsibility; the API side is ours. All technology used is public open-source — no proprietary or patented components. Full security design: SPEAKER_SECURITY.md in the public repo.</p>
      </section>

      <p className="text-center text-sm mb-8"><Link href="/speaker" className="underline t-gold">← Back to speaker page</Link></p>
    </div>
  );
}
