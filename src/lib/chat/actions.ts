// 聊天功能层 — 机器人可调用的轻功能(纯文本结果,不产生订单;付费功能走引导+深链)
import { performDivination } from "@/lib/divination";
import { selectAuspiciousDays } from "@/lib/calendar";
import { goatFortunes, zodiacAnimals, zodiacKeyFromBirthDate } from "@/data/goat-2027";
import { cnyGreetings } from "@/data/cny-greetings";
import { cnyDays } from "@/data/cny-traditions";

export type BotAction =
  | { kind: "daily_hexagram" }
  | { kind: "divination"; question?: string }
  | { kind: "zodiac_fortune"; animal: string }
  | { kind: "zodiac_from_birthdate"; date: string }
  | { kind: "auspicious_date"; date: string; event?: string }
  | { kind: "greeting"; relationship?: string }
  | { kind: "festival_info" }
  | { kind: "site_help" }
  | { kind: "naming_hook" };

const EVENTS: Record<string, string> = {
  wedding: "wedding", engagement: "engagement", business: "business", travel: "travel",
  moving: "moving", contract: "contract", construction: "construction", medical: "medical",
  education: "education", meeting: "meeting", renovation: "renovation", date: "date",
};

export function runBotAction(a: BotAction, lang: "zh" | "ru" | "ja" | "en" = "en"): string {
  switch (a.kind) {
    case "daily_hexagram": {
      const r = performDivination({ method: "random" as never });
      return `今日卦象:${r.mainHexagram.nameZh} ${r.mainHexagram.nameEn}
${lang === "zh" ? r.mainHexagram.judgment.slice(0, 200) : lang === "ru" ? (r.mainHexagram.judgmentRu ?? r.mainHexagram.judgmentEn).slice(0, 200) : r.mainHexagram.judgmentEn.slice(0, 200)}`;
    }
    case "divination": {
      const r = performDivination({ method: "random" as never, question: a.question });
      return `卦象:${r.mainHexagram.nameEn}(${r.mainHexagram.nameZh})。${r.mainHexagram.judgmentEn.slice(0, 260)}${a.question ? "\n针对你的问题,这卦的建议已包含在上面的判词里。" : ""}`;
    }
    case "zodiac_fortune": {
      const f = goatFortunes[a.animal];
      if (!f) return "这个生肖我还没学会,试试 rat/ox/tiger/rabbit/dragon/snake/horse/goat/monkey/rooster/dog/pig 之一。";
      const pick = (o: Record<string, string>) => (o[lang] ?? o.en) as string;
      const sm = pick(f.summary as unknown as Record<string, string>);
      const lm = pick(f.luckyMonths as unknown as Record<string, string>);
      const ts = pick(f.taisui as unknown as Record<string, string>);
      const head = lang === "zh" ? `${f.animal} 在 2027 火羊年:` : lang === "ru" ? `${f.animal} в год Огненной Козы 2027:` : lang === "ja" ? `${f.animal} 2027年火の未年:` : `${f.animal} in the Fire Goat year 2027:`;
      const lbl = lang === "zh" ? "幸运月:" : lang === "ru" ? " Удачные месяцы: " : lang === "ja" ? " ラッキー月:" : " Lucky months:";
      return `${head}${sm}${lbl}${lm}。${ts ? (lang === "zh" ? "注意:" : lang === "ru" ? " Внимание: " : " Note: ") + ts : ""} ${"https://www.culture-of-china.com/goat-2027/" + a.animal}`;
    }
    case "zodiac_from_birthdate": {
      const key = zodiacKeyFromBirthDate(a.date);
      if (!key) return "日期格式没读出来,给我 YYYY-MM-DD 的出生日期试试。";
      const f = goatFortunes[key];
      const name = zodiacAnimals.find(z => z.key === key)?.nameEn ?? key;
      return `你的生肖是 ${name}。2027 年运势:${f.summary.en}完整逐月:https://www.culture-of-china.com/goat-2027/${key}`;
    }
    case "auspicious_date": {
      const d = a.date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!d) return lang === "zh" ? "给我一个具体日期(YYYY-MM-DD),我帮你查吉凶。" : "Give me a date (YYYY-MM-DD) and I will check it.";
      const ev = a.event ? (EVENTS[a.event.toLowerCase()] ?? "date") : "date";
      const r = selectAuspiciousDays({ startDate: a.date, endDate: a.date, eventType: ev as never });
      const days = (r as { auspiciousDays?: { date: string; score: number; reason?: string }[] }).auspiciousDays ?? [];
      const top = days[0];
      const LA: Record<string, [string, string]> = {
        zh: [`${a.date} 这一天对「${ev}」来说一般,建议换一天,或者到 /calendar 看更多选择。`, `${a.date} 对「${ev}」是吉日(评分 ${top?.score ?? ""})`],
        ru: [`${a.date} — обычный день для «${ev}». Другую дату можно подобрать на /calendar.`, `${a.date} — благоприятный день для «${ev}» (балл ${top?.score ?? ""})`],
        ja: [`${a.date}は「${ev}」には普通の日です。/calendar で別の日を。`, `${a.date}は「${ev}」に吉日(スコア ${top?.score ?? ""})`],
        en: [`${a.date} is an ordinary day for "${ev}" — try /calendar for alternatives.`, `${a.date} is an auspicious day for "${ev}" (score ${top?.score ?? ""})`],
      };
      const LAp = LA[lang] ?? LA.en;
      if (!days.length) return LAp[0];
      return LAp[1] + (top.reason ? " · " + top.reason : "") + "。";
    }
    case "greeting": {
      const rel = cnyGreetings[a.relationship ?? "friend"] ?? cnyGreetings.friend;
      const g = rel.items[Math.floor(Math.random() * rel.items.length)];
      return `新年祝福(${rel.label}):\n${g.zh}\n${g.pinyin}\n${g.en}`;
    }
    case "festival_info": {
      const today = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
      const d = cnyDays.find(x => x.date >= today) ?? cnyDays[cnyDays.length - 1];
      return `最近的春节习俗(${d.date},${d.lunar}):${d.title.en}——${d.desc.en}`;
    }
    case "site_help": {
      return "起名 /naming,择日 /calendar,占卜 /divination,解梦 /tools/dream-ai,生肖运势 /goat-2027。免费预览,满意再解锁(首单 $1.99)。";
    }
    case "naming_hook": {
      const L = {
        zh: "起名看这里:https://www.culture-of-china.com/naming — 输入出生信息,免费预览 5 个名字,满意再解锁完整版(首单 $1.99)。",
        ru: "Подбор имени здесь: https://www.culture-of-china.com/ru/naming — бесплатный предпросмотр 5 имён, полная версия от $1.99 за первое чтение.",
        ja: "名前はこちら: https://www.culture-of-china.com/ja/naming — 無料で5つの候補をプレビュー、初回 $1.99 でフル版を。",
        en: "Names live here: https://www.culture-of-china.com/naming — free preview of 5 names, unlock the full story from $1.99 on your first reading.",
      };
      return L[lang] ?? L.en;
    }
    default:
      return "";
  }
}
