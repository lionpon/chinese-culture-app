import type { Metadata } from "next";
import { Link } from "@/navigation";
import { goatYear, goatFortunes, zodiacAnimals } from "@/data/goat-2027";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import GoatCountdown from "@/components/GoatCountdown";
import ZodiacBirthFinder from "@/components/ZodiacBirthFinder";
import GuideCTA from "@/components/GuideCTA";

type Locale = "en" | "ru" | "ja" | "uk";

const names: Record<Locale, Record<string, string>> = {
  en: { rat: "Rat", ox: "Ox", tiger: "Tiger", rabbit: "Rabbit", dragon: "Dragon", snake: "Snake", horse: "Horse", goat: "Goat", monkey: "Monkey", rooster: "Rooster", dog: "Dog", pig: "Pig" },
  ru: { rat: "Крыса", ox: "Бык", tiger: "Тигр", rabbit: "Кролик", dragon: "Дракон", snake: "Змея", horse: "Лошадь", goat: "Коза", monkey: "Обезьяна", rooster: "Петух", dog: "Собака", pig: "Свинья" },
  ja: { rat: "子", ox: "丑", tiger: "寅", rabbit: "卯", dragon: "辰", snake: "巳", horse: "午", goat: "未", monkey: "申", rooster: "酉", dog: "戌", pig: "亥" },
  uk: { rat: "Щур", ox: "Бик", tiger: "Тигр", rabbit: "Кролик", dragon: "Дракон", snake: "Змія", horse: "Кінь", goat: "Коза", monkey: "Мавпа", rooster: "Півень", dog: "Собака", pig: "Свиня" },
};

const ui: Record<Locale, Record<string, string>> = {
  en: { choose: "Choose Your Zodiac Animal", hint: "Tap your sign for the full 2027 month-by-month fortune", birthTitle: "Find Your Sign by Birth Date", birthSub: "Enter your Gregorian birth date — we will match your Chinese zodiac and take you to your 2027 fortune.", birthBtn: "Show My Fortune", birthErr: "Please enter a valid date (1924–2028).", found: "Your sign:", cdDays: "Days", cdHours: "Hours", cdMin: "Min", cdSec: "Sec", countdownTitle: "Chinese New Year 2027 · February 6", taisuiBadge: "Taisui year", calTitle: "CNY Traditions Calendar", calDesc: "22 days of customs, from Kitchen God Day to the Lantern Festival.", greetTitle: "CNY Greeting Generator", greetDesc: "Create a Chinese New Year greeting card with pinyin and meaning." },
  ru: { choose: "Выберите ваш знак", hint: "Нажмите на знак — полный прогноз на 2027 по месяцам", birthTitle: "Узнайте знак по дате рождения", birthSub: "Введите дату рождения — мы определим ваш знак и покажем прогноз на 2027.", birthBtn: "Показать прогноз", birthErr: "Введите корректную дату (1924–2028).", found: "Ваш знак:", cdDays: "Дней", cdHours: "Часов", cdMin: "Мин", cdSec: "Сек", countdownTitle: "Китайский Новый год 2027 · 6 февраля", taisuiBadge: "Год Тай-Суй", calTitle: "Календарь новогодних традиций", calDesc: "22 дня обычаев — от дня Бога Очага до Праздника фонарей.", greetTitle: "Генератор новогодних поздравлений", greetDesc: "Создайте открытку с пиньинем и переводом." },

  ja: { choose: "あなたの干支を選ぶ", hint: "干支をタップして2027年の月ごと運勢を見る", birthTitle: "生年月日から干支を調べる", birthSub: "西暦の生年月日を入力すると、あなたの干支と2027年の運勢をご案内します。", birthBtn: "運勢を見る", birthErr: "正しい日付を入力してください（1924–2028）。", found: "あなたの干支：", cdDays: "日", cdHours: "時間", cdMin: "分", cdSec: "秒", countdownTitle: "2027年 春節 · 2月6日", taisuiBadge: "太歳の年", calTitle: "春節の伝統カレンダー", calDesc: "竈の神の日から元宵節まで、22日間の習わし。", greetTitle: "新年の挨拶ジェネレーター", greetDesc: "ピンインと意味付きの年賀カードを作成。" },
  uk: { choose: "Оберіть свій знак", hint: "Натисніть на знак — повний прогноз на 2027 по місяцях", birthTitle: "Дізнайтеся свій знак за датою народження", birthSub: "Введіть дату народження — ми визначимо ваш знак і покажемо прогноз на 2027.", birthBtn: "Показати прогноз", birthErr: "Введіть коректну дату (1924–2028).", found: "Ваш знак:", cdDays: "Днів", cdHours: "Годин", cdMin: "Хв", cdSec: "Сек", countdownTitle: "Китайський Новий рік 2027 · 6 лютого", taisuiBadge: "Рік Тай-Суй", calTitle: "Календар новорічних традицій", calDesc: "22 дні звичаїв — від дня Бога Вогнища до Свята ліхтарів.", greetTitle: "Генератор новорічних привітань", greetDesc: "Створіть листівку з піньїнем і перекладом." },
};
interface Props { params: Promise<{ locale: string }> }

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Year of the Goat 2027 — Monthly Horoscope for All 12 Signs",
    description: "2027 Fire Goat year: month-by-month fortune for all 12 Chinese zodiac signs, lucky months, Ben Ming Nian guide, CNY traditions calendar, and greetings from your birth date.",
    alternates: { canonical: "https://www.culture-of-china.com/goat-2027" },
  };
}

export default async function Goat2027Page({ params }: Props) {
  const { locale } = await params;
  const l: Locale = (["en", "ru", "ja", "uk"] as Locale[]).includes(locale as Locale) ? (locale as Locale) : "en";
  const u = ui[l];

  return (
    <div className="max-w-4xl mx-auto">
      <AnalyticsTracker />
      <section className="text-center py-10 sm:py-14">
        <h1 className="text-2xl sm:text-4xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>{goatYear.yearTitle[l]}</h1>
        <p className="text-sm sm:text-base mb-1" style={{ color: "var(--gold)" }}>{goatYear.element[l]} · {goatYear.startDate[l]}</p>
        <p className="text-xs sm:text-sm font-semibold mb-3" style={{ color: "var(--text-muted)" }}>{u.countdownTitle}</p>
        <GoatCountdown labels={{ days: u.cdDays, hours: u.cdHours, minutes: u.cdMin, seconds: u.cdSec }} />
        <p className="text-sm max-w-2xl mx-auto leading-relaxed mt-4" style={{ color: "var(--text-muted)" }}>{goatYear.overview[l]}</p>
      </section>

      <section className="mb-8 max-w-xl mx-auto">
        <ZodiacBirthFinder ui={{ title: u.birthTitle, subtitle: u.birthSub, placeholder: "YYYY-MM-DD", button: u.birthBtn, error: u.birthErr, found: u.found }} />
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-center mb-3" style={{ color: "var(--text-primary)" }}>{u.choose}</h2>
        <p className="text-center text-xs mb-5" style={{ color: "var(--text-muted)" }}>{u.hint}</p>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {zodiacAnimals.map(a => {
            const f = goatFortunes[a.key];
            const taisuiHit = f.taisui[l] !== "";
            return (
              <Link key={a.key} href={`/goat-2027/${a.key}`} className="rounded-xl border p-3 text-center transition-colors hover:opacity-80" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
                <div className="text-2xl mb-1">{a.nameZh}</div>
                <div className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{names[l][a.key]}</div>
                <div className="text-[10px]" style={{ color: taisuiHit ? "var(--vermilion)" : "var(--text-muted)" }}>#{f.ranking} {taisuiHit ? "⚠️" : ""}</div>
              </Link>
            );
          })}
        </div>
        <p className="text-center text-[10px] mt-2" style={{ color: "var(--text-muted)" }}>
          ⚠️ = {u.taisuiBadge} · 2027: {names[l].goat} / {names[l].ox} / {names[l].dog} / {names[l].rat}
        </p>
      </section>

      <section className="grid sm:grid-cols-2 gap-4 mb-8">
        <Link href="/goat-2027/cny-calendar" className="rounded-xl border p-4" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
          <p className="text-sm font-semibold mb-1" style={{ color: "var(--gold)" }}>🏮 {u.calTitle}</p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>{u.calDesc}</p>
        </Link>
        <Link href="/tools/cny-greeting" className="rounded-xl border p-4" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
          <p className="text-sm font-semibold mb-1" style={{ color: "var(--gold)" }}>🧧 {u.greetTitle}</p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>{u.greetDesc}</p>
        </Link>
      </section>

      <GuideCTA href="/naming" service="naming" />
    </div>
  );
}
