import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Link } from "@/navigation";
import { goatYear, goatFortunes, zodiacAnimals, type Lang } from "@/data/goat-2027";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import GuideCTA from "@/components/GuideCTA";
import GoatSubscribeForm from "@/components/GoatSubscribeForm";
import GoatFaq from "@/components/GoatFaq";

const names: Record<Lang, Record<string, string>> = {
  en: { rat: "Rat", ox: "Ox", tiger: "Tiger", rabbit: "Rabbit", dragon: "Dragon", snake: "Snake", horse: "Horse", goat: "Goat", monkey: "Monkey", rooster: "Rooster", dog: "Dog", pig: "Pig" },
  ru: { rat: "Крыса", ox: "Бык", tiger: "Тигр", rabbit: "Кролик", dragon: "Дракон", snake: "Змея", horse: "Лошадь", goat: "Коза", monkey: "Обезьяна", rooster: "Петух", dog: "Собака", pig: "Свинья" },
  ja: { rat: "子", ox: "丑", tiger: "寅", rabbit: "卯", dragon: "辰", snake: "巳", horse: "午", goat: "未", monkey: "申", rooster: "酉", dog: "戌", pig: "亥" },
  uk: { rat: "Щур", ox: "Бик", tiger: "Тигр", rabbit: "Кролик", dragon: "Дракон", snake: "Змія", horse: "Кінь", goat: "Коза", monkey: "Мавпа", rooster: "Півень", dog: "Собака", pig: "Свиня" },
};

const monthNames: Record<Lang, string[]> = {
  en: ["Feb 2027", "Mar 2027", "Apr 2027", "May 2027", "Jun 2027", "Jul 2027", "Aug 2027", "Sep 2027", "Oct 2027", "Nov 2027", "Dec 2027", "Jan 2028"],
  ru: ["Фев 2027", "Мар 2027", "Апр 2027", "Май 2027", "Июн 2027", "Июл 2027", "Авг 2027", "Сен 2027", "Окт 2027", "Ноя 2027", "Дек 2027", "Янв 2028"],
  ja: ["2027年2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月", "2028年1月"],
  uk: ["Лют 2027", "Бер 2027", "Кві 2027", "Тра 2027", "Чер 2027", "Лип 2027", "Сер 2027", "Вер 2027", "Жов 2027", "Лис 2027", "Гру 2027", "Січ 2028"],
};

const labels: Record<Lang, Record<string, string>> = {
  en: { career: "Career", love: "Love", wealth: "Wealth", health: "Health", luckyColor: "Lucky Colors", luckyNumber: "Lucky Numbers", compatible: "Most Compatible", avoid: "Watch Out For", summary: "2027 in One Line", luckyMonths: "Lucky Months", taisuiTitle: "Taisui Notice", monthly: "Month-by-Month Fortune", back: "← All 12 Signs", rank: "of 12 · Overall Rank", titleSuffix: "Goat Year 2027 Monthly Fortune", disclaimer: "For entertainment and cultural appreciation." },
  ru: { career: "Карьера", love: "Любовь", wealth: "Богатство", health: "Здоровье", luckyColor: "Счастливые цвета", luckyNumber: "Счастливые числа", compatible: "Совместимость", avoid: "Осторожно", summary: "2027 одной строкой", luckyMonths: "Удачные месяцы", taisuiTitle: "Предупреждение Тай-Суй", monthly: "Прогноз по месяцам", back: "← Все 12 знаков", rank: "из 12 · Общий рейтинг", titleSuffix: "Год Козы 2027: прогноз по месяцам", disclaimer: "Для развлечения и знакомства с культурой." },
  ja: { career: "仕事運", love: "恋愛運", wealth: "金運", health: "健康運", luckyColor: "ラッキーカラー", luckyNumber: "ラッキーナンバー", compatible: "相性の良い干支", avoid: "注意すべき干支", summary: "2027年を一言で", luckyMonths: "ラッキー月", taisuiTitle: "太歳のお知らせ", monthly: "月ごとの運勢", back: "← 十二支一覧へ", rank: "位 / 12 · 総合ランキング", titleSuffix: "2027年未年 月ごとの運勢", disclaimer: "娯楽および文化紹介を目的としています。" },
  uk: { career: "Кар'єра", love: "Кохання", wealth: "Статки", health: "Здоров'я", luckyColor: "Щасливі кольори", luckyNumber: "Щасливі числа", compatible: "Найкраща сумісність", avoid: "Обережно", summary: "2027 одним рядком", luckyMonths: "Вдалі місяці", taisuiTitle: "Попередження Тай-Суй", monthly: "Прогноз по місяцях", back: "← Усі 12 знаків", rank: "із 12 · Загальний рейтинг", titleSuffix: "Рік Кози 2027: прогноз по місяцях", disclaimer: "Для розваги та культурного ознайомлення." },
};

const subUi: Record<Lang, { title: string; sub: string; placeholder: string; button: string; success: string; error: string; calTitle: string; calDesc: string; greetTitle: string; greetDesc: string; nameTitle: string; nameDesc: string; datesTitle: string; datesDesc: string }> = {
  en: { calTitle: "CNY Traditions Calendar", calDesc: "22 days of customs until the Lantern Festival.", greetTitle: "CNY Greeting Generator", greetDesc: "Send a blessing with pinyin and meaning.", nameTitle: "A Name for Your Sign", nameDesc: "Five personalized Chinese names from your birth chart.", datesTitle: "Auspicious Dates for Your Sign", datesDesc: "Pick a lucky day for weddings, moves, and launches.", title: "Get Your Monthly Fortune", sub: "One email on the 1st of each month with your sign's fortune for that month. Free, no spam.", placeholder: "you@example.com", button: "Subscribe", success: "You are in! Your first monthly fortune arrives on the 1st.", error: "Please enter a valid email." },
  ru: { calTitle: "Календарь новогодних традиций", calDesc: "22 дня обычаев до Праздника фонарей.", greetTitle: "Генератор поздравлений", greetDesc: "Отправьте пожелание с пиньинем и переводом.", nameTitle: "Имя для вашего знака", nameDesc: "Пять персональных китайских имён по вашей карте рождения.", datesTitle: "Благоприятные даты для вашего знака", datesDesc: "Выберите удачный день для свадьбы, переезда и стартов.", title: "Получайте прогноз на месяц", sub: "Одно письмо 1-го числа каждого месяца с прогнозом для вашего знака. Бесплатно, без спама.", placeholder: "you@example.com", button: "Подписаться", success: "Готово! Первый прогноз придёт 1-го числа.", error: "Введите корректный email." },
  ja: { calTitle: "春節の伝統カレンダー", calDesc: "元宵節までの22日間の習わし。", greetTitle: "新年の挨拶ジェネレーター", greetDesc: "ピンインと意味付きの祝福を送りましょう。", nameTitle: "あなたの干支に合う名前", nameDesc: "生年月日から作る5つの中国名。", datesTitle: "あなたの干支の吉日", datesDesc: "結婚・引っ越し・開業に良い日を選びましょう。", title: "毎月の運勢を受け取る", sub: "毎月1日にあなたの干支の月運を1通お届けします。無料・スパムなし。", placeholder: "you@example.com", button: "登録する", success: "登録完了!最初の月運は1日にお届けします。", error: "正しいメールアドレスを入力してください。" },
  uk: { calTitle: "Календар новорічних традицій", calDesc: "22 дні звичаїв до Свята ліхтарів.", greetTitle: "Генератор привітань", greetDesc: "Надішліть побажання з піньїнем і перекладом.", nameTitle: "Ім'я для вашого знака", nameDesc: "П'ять персональних китайських імен за картою народження.", datesTitle: "Сприятливі дати для вашого знака", datesDesc: "Оберіть вдалий день для весілля, переїзду й стартів.", title: "Отримуйте прогноз на місяць", sub: "Один лист 1-го числа щомісяця з прогнозом для вашого знака. Безкоштовно, без спаму.", placeholder: "you@example.com", button: "Підписатися", success: "Готово! Перший прогноз прийде 1-го числа.", error: "Введіть коректний email." },
};

const fallback = (entry: { en: { career: string; love: string; wealth: string; health: string } } & Partial<Record<Lang, { career: string; love: string; wealth: string; health: string }>>, l: Lang) => entry[l] ?? entry.en;

interface Props { params: Promise<{ locale: string; animal: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { animal } = await params;
  const f = goatFortunes[animal];
  if (!f) return { title: "Not Found" };
  return {
    title: `${f.animal} — ${labels.en.titleSuffix}`,
    description: `${f.summary.en} Lucky months: ${f.luckyMonths.en}.`,
    alternates: { canonical: `https://www.culture-of-china.com/goat-2027/${animal}` },
  };
}
export default async function AnimalPage({ params }: Props) {
  const { locale, animal } = await params;
  const l: Lang = (["en", "ru", "ja", "uk"] as Lang[]).includes(locale as Lang) ? (locale as Lang) : "en";
  const f = goatFortunes[animal];
  if (!f) notFound();
  const lb = labels[l];
  const name = names[l][animal] || f.animal;

  return (
    <div className="max-w-3xl mx-auto">
      <AnalyticsTracker />
      <div className="pt-6">
        <Link href="/goat-2027" className="text-xs underline" style={{ color: "var(--text-muted)" }}>{lb.back}</Link>
      </div>

      <header className="text-center py-8">
        <div className="text-5xl mb-2">{zodiacAnimals.find(a => a.key === animal)?.nameZh}</div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>{name} — {goatYear.yearTitle[l]}</h1>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{goatYear.element[l]} · #{f.ranking} {lb.rank}</p>
        {f.taisui[l] !== "" && (
          <div className="mt-3 rounded-lg border p-3 max-w-lg mx-auto" style={{ borderColor: "var(--vermilion)", backgroundColor: "var(--bg-surface)" }}>
            <p className="text-xs font-semibold mb-1" style={{ color: "var(--vermilion)" }}>⚠️ {lb.taisuiTitle}</p>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>{f.taisui[l]}</p>
          </div>
        )}
      </header>

      <section className="rounded-xl border p-4 mb-6" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
        <p className="text-sm leading-relaxed mb-3" style={{ color: "var(--text-body)" }}>{f.summary[l] || f.summary.en}</p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <p><strong style={{ color: "var(--gold)" }}>{lb.luckyColor}:</strong> {f.luckyColor[l] || f.luckyColor.en}</p>
          <p><strong style={{ color: "var(--gold)" }}>{lb.luckyNumber}:</strong> {f.luckyNumber[l] || f.luckyNumber.en}</p>
          <p><strong style={{ color: "var(--gold)" }}>{lb.compatible}:</strong> {f.compatible[l] || f.compatible.en}</p>
          <p><strong style={{ color: "var(--gold)" }}>{lb.avoid}:</strong> {f.avoid[l] || f.avoid.en}</p>
        </div>
        <p className="text-xs mt-2"><strong style={{ color: "var(--gold)" }}>{lb.luckyMonths}:</strong> {f.luckyMonths[l] || f.luckyMonths.en}</p>
      </section>

      <h2 className="text-lg font-semibold text-center mb-4" style={{ color: "var(--text-primary)" }}>{lb.monthly}</h2>
      <div className="space-y-3 mb-8">
        {f.months.map((m, i) => {
          const a = fallback(m, l);
          return (
            <div key={i} className="rounded-xl border p-3" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
              <p className="text-sm font-bold mb-2" style={{ color: "var(--gold)" }}>{monthNames[l][i]}</p>
              <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1 text-xs leading-relaxed">
                <p><strong>{lb.career}:</strong> {a.career}</p>
                <p><strong>{lb.love}:</strong> {a.love}</p>
                <p><strong>{lb.wealth}:</strong> {a.wealth}</p>
                <p><strong>{lb.health}:</strong> {a.health}</p>
              </div>
            </div>
          );
        })}
      </div>

      <GoatSubscribeForm zodiac={animal} ui={subUi[l]} />
      <section className="grid grid-cols-2 gap-3 my-6">
        <Link href="/goat-2027/cny-calendar" className="rounded-xl border p-3" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
          <p className="text-xs font-semibold mb-1" style={{ color: "var(--gold)" }}>🏮 {subUi[l].calTitle}</p>
          <p className="text-[10px] leading-relaxed" style={{ color: "var(--text-muted)" }}>{subUi[l].calDesc}</p>
        </Link>
        <Link href="/tools/cny-greeting" className="rounded-xl border p-3" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
          <p className="text-xs font-semibold mb-1" style={{ color: "var(--gold)" }}>🧧 {subUi[l].greetTitle}</p>
          <p className="text-[10px] leading-relaxed" style={{ color: "var(--text-muted)" }}>{subUi[l].greetDesc}</p>
        </Link>
        <Link href="/naming" className="rounded-xl border p-3" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
          <p className="text-xs font-semibold mb-1" style={{ color: "var(--gold)" }}>✨ {subUi[l].nameTitle}</p>
          <p className="text-[10px] leading-relaxed" style={{ color: "var(--text-muted)" }}>{subUi[l].nameDesc}</p>
        </Link>
        <Link href="/calendar" className="rounded-xl border p-3" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
          <p className="text-xs font-semibold mb-1" style={{ color: "var(--gold)" }}>📅 {subUi[l].datesTitle}</p>
          <p className="text-[10px] leading-relaxed" style={{ color: "var(--text-muted)" }}>{subUi[l].datesDesc}</p>
        </Link>
      </section>

      <GoatFaq animal={animal} l={l} />

      <p className="text-center text-[10px] mb-8" style={{ color: "var(--text-muted)" }}>{lb.disclaimer}</p>
      <GuideCTA href="/naming" service="naming" />
    </div>
  );
}
