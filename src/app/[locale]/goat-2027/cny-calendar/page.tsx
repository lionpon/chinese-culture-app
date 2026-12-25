import type { Metadata } from "next";
import { Link } from "@/navigation";
import { cnyDays } from "@/data/cny-traditions";
import { goatYear, type Lang } from "@/data/goat-2027";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import GuideCTA from "@/components/GuideCTA";

const ui: Record<Lang, { title: string; sub: string; hint: string }> = {
  en: { title: "CNY Traditions Calendar — 22 Days to Lantern Festival", sub: "From Kitchen God Day (Jan 30) to the Lantern Festival (Feb 20), one custom per day.", hint: "Customs vary by region — this is the most widely shared sequence." },
  ru: { title: "Календарь традиций — 22 дня до Праздника фонарей", sub: "От дня Бога Очага (30 января) до Праздника фонарей (20 февраля) — по одному обычаю в день.", hint: "Обычаи различаются по регионам — здесь самая распространённая последовательность." },
  ja: { title: "春節の伝統カレンダー — 元宵節までの22日間", sub: "竈の神の日（1月30日）から元宵節（2月20日）まで、毎日ひとつの習わし。", hint: "地域によって習わしは異なります。ここでは最も広く伝わる順序を紹介します。" },
  uk: { title: "Календар традицій — 22 дні до Свята ліхтарів", sub: "Від дня Бога Вогнища (30 січня) до Свята ліхтарів (20 лютого) — один звичай щодня.", hint: "Звичаї різняться за регіонами — тут найпоширеніша послідовність." },
};

interface Props { params: Promise<{ locale: string }> }

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Chinese New Year 2027 Traditions Calendar — 22 Days of Customs",
    description: "Day-by-day guide to Chinese New Year customs: Kitchen God Day, reunion dinner, red envelopes, welcoming wealth, and the Lantern Festival.",
    alternates: { canonical: "https://www.culture-of-china.com/goat-2027/cny-calendar" },
  };
}

export default async function CnyCalendarPage({ params }: Props) {
  const { locale } = await params;
  const l: Lang = (["en", "ru", "ja", "uk"] as Lang[]).includes(locale as Lang) ? (locale as Lang) : "en";
  const u = ui[l];

  return (
    <div className="max-w-3xl mx-auto">
      <AnalyticsTracker />
      <header className="text-center py-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>{u.title}</h1>
        <p className="text-sm mb-1" style={{ color: "var(--gold)" }}>{goatYear.yearTitle[l]} · {goatYear.startDate[l]}</p>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{u.sub}</p>
      </header>

      <div className="space-y-3 mb-8">
        {cnyDays.map(d => (
          <div key={d.date} className="rounded-xl border p-4" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
            <div className="flex flex-wrap items-baseline gap-2 mb-1">
              <span className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>{d.date}</span>
              <span className="text-xs" style={{ color: "var(--vermilion)" }}>{d.lunar}</span>
              <span className="text-sm font-bold" style={{ color: "var(--gold)" }}>{d.title[l] || d.title.en}</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--text-body)" }}>{d.desc[l] || d.desc.en}</p>
          </div>
        ))}
      </div>

      <p className="text-center text-[10px] mb-4" style={{ color: "var(--text-muted)" }}>{u.hint}</p>
      <div className="text-center mb-8"><Link href="/goat-2027" className="text-xs underline" style={{ color: "var(--gold)" }}>← Year of the Goat 2027</Link></div>
      <GuideCTA href="/naming" service="naming" />
    </div>
  );
}
