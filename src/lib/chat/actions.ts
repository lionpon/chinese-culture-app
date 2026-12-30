// 聊天功能层 — 机器人可调用的轻功能(纯文本结果,不产生订单;付费功能走引导+深链)
import { performDivination } from "@/lib/divination";
import { generateNames } from "@/lib/naming";
import { selectAuspiciousDays } from "@/lib/calendar";
import { goatFortunes, zodiacAnimals, zodiacKeyFromBirthDate } from "@/data/goat-2027";
import { cnyGreetings } from "@/data/cny-greetings";
import { cnyDays } from "@/data/cny-traditions";
import { prisma } from "@/lib/db";
import { getCitation } from "@/data/hexagram-citations";
import { hexagramApplications } from "@/data/hexagram-applications";

// 日卦的「今日应用」(12/30 用户定: 理念联系实际,工作/生活各一段); uk 未生成 → 复用 en
function applyToday(id: number, lang: string): string {
  const app = hexagramApplications[id]?.[lang as "zh" | "en" | "ru" | "ja"] ?? hexagramApplications[id]?.en;
  if (!app) return "";
  return `\n今日应用——工作:${app.work}生活:${app.life}`;
}

export type BotAction =
  | { kind: "daily_hexagram" }
  | { kind: "divination"; question?: string }
  | { kind: "zodiac_fortune"; animal: string }
  | { kind: "zodiac_from_birthdate"; date: string }
  | { kind: "auspicious_date"; date: string; event?: string }
  | { kind: "greeting"; relationship?: string }
  | { kind: "festival_info" }
  | { kind: "site_help" }
  | { kind: "naming_hook" }
  | { kind: "subscribe_email"; email: string }
  | { kind: "naming_generate"; gender: "male" | "female"; date: string; hour: number };

const EVENTS: Record<string, string> = {
  wedding: "wedding", engagement: "engagement", business: "business", travel: "travel",
  moving: "moving", contract: "contract", construction: "construction", medical: "medical",
  education: "education", meeting: "meeting", renovation: "renovation", date: "date",
};


function buildHexagramText(r: ReturnType<typeof performDivination>, lang: "zh" | "ru" | "ja" | "en", withQuestion: boolean): string {
  const QP = "https://www.culture-of-china.com/quick-pay/divination";
  const h = r.mainHexagram;
  const J = lang === "zh" ? h.judgment : lang === "ru" ? (h.judgmentRu ?? h.judgmentEn) : lang === "ja" ? (h.judgmentJa ?? h.judgmentEn) : h.judgmentEn;
  const D = lang === "zh" ? h.description : lang === "ru" ? (h.descriptionRu ?? h.descriptionEn) : lang === "ja" ? (h.descriptionJa ?? h.descriptionEn) : h.descriptionEn;
  const A = lang === "zh" ? h.advice : lang === "ru" ? (h.adviceRu ?? h.descriptionRu ?? h.descriptionEn) : lang === "ja" ? (h.adviceJa ?? h.descriptionJa ?? h.descriptionEn) : (h.descriptionEn);
  const cit = getCitation(h.id);
  if (lang === "zh" && cit) {
    const hooks = ["想听完整解读?点这里直达解锁页,付完立刻显示: " + QP, "完整答案在这,一键解锁($1.99 首单): " + QP, "对照自己的事看完整版?直接解锁: " + QP];
    return [
      "卦象: " + h.nameZh + " " + h.nameEn,
      "卦辞: " + h.judgment.slice(0, 90),
      "彖传(大势): " + cit.tuanZhuan.slice(0, 110),
      "象传(行事): " + cit.xiangZhuan.slice(0, 110),
      hooks[Math.floor(Math.random() * hooks.length)],
      "每天早上想直接收到一卦?把邮箱发我,我帮你订。",
    ].join("\n");
  }
  if (lang === "en" && cit) {
    const hooks = ["Unlock the full reading here — pay and it appears instantly: " + QP, "Your complete answer, one tap away ($1.99 first reading): " + QP, "See the whole picture: unlock now — " + QP];
    return [
      "Hexagram: " + h.nameEn + " " + h.nameZh,
      "Judgment: " + h.judgmentEn.slice(0, 110),
      "Commentary: " + cit.tuanZhuanEn.slice(0, 140),
      "Image: " + cit.xiangZhuanEn.slice(0, 140),
      hooks[Math.floor(Math.random() * hooks.length)],
      "Want the daily hexagram in your inbox? Send me your email and I'll set it up.",
    ].join("\n");
  }
  const sent = D.split(/(?<=[。.!?])s*/).filter(x => x.trim());
  const work = sent[0] ?? "";
  const love = sent[1] ?? sent[0] ?? "";
  const labels = lang === "zh"
    ? { name: "今日卦象", work: "工作", love: "感情", decide: "决策" }
    : lang === "ru"
    ? { name: "Гексаграмма дня", work: "Работа", love: "Отношения", decide: "Решение" }
    : lang === "ja"
    ? { name: "今日の卦", work: "仕事", love: "恋愛", decide: "決断" }
    : { name: "Today's Hexagram", work: "Work", love: "Love", decide: "Decision" };
  const hooks = lang === "zh"
    ? ["想听这卦对你眼下处境的完整解读?到 /divination 起一卦,完整版首单 $1.99。", "这卦对你具体问题的完整答案在 /divination,首单 $1.99 一次解锁。", "拿去对照你自己的事?/divination 免费起卦,满意再解锁完整版(首单 $1.99)。"]
    : lang === "ru"
    ? ["Полное толкование — оплатите и читайте сразу: " + QP, "Полный разбор в один клик (первое чтение $1.99): " + QP, "Вся картина сразу: разблокировать — " + QP]
    : lang === "ja"
    ? ["詳しい読み解きを今すぐ: 支払い後すぐ表示 — " + QP, "完全な解釈をワンタップで(初回 $1.99): " + QP, "全体像を見るならこちら: " + QP]
    : ["Want the full reading for your situation? /divination — first reading $1.99.", "The complete answer to your question lives on /divination — $1.99 for your first reading.", "Hold it up against your own life: /divination, unlock the full reading from $1.99."];
  const hook = hooks[Math.floor(Math.random() * hooks.length)];
  return [
    labels.name + ": " + h.nameZh + " " + h.nameEn,
    (lang === "zh" ? "" : "") + J.slice(0, 140),
    labels.work + ": " + work.slice(0, 120),
    labels.love + ": " + love.slice(0, 120),
    labels.decide + ": " + A.slice(0, 120),
    withQuestion ? "\n" + hook : hook,
    (lang === "zh" ? "每天早上想直接收到一卦?把邮箱发我,我帮你订。" : lang === "ru" ? "Хотите гексаграмму дня на почту? Просто пришлите email — подпишу." : lang === "ja" ? "毎朝の卦をメールで?アドレスを送ってください。登録します。" : "Want the daily hexagram in your inbox? Send me your email and I'll set it up."),
  ].filter(Boolean).join("\n");
}

export async function runBotAction(a: BotAction, lang: "zh" | "ru" | "ja" | "en" = "en"): Promise<string> {
  switch (a.kind) {
    case "daily_hexagram": {
      const r = performDivination({ method: "random" as never });
      return buildHexagramText(r, lang, false) + applyToday(r.mainHexagram.id, lang);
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
      const ZL = {
        zh: `你的生肖是 ${name}。2027 年运势:${f.summary.en}完整逐月:https://www.culture-of-china.com/goat-2027/${key}`,
        ru: `Ваш знак — ${name}. 2027: ${f.summary.ru || f.summary.en} Полный разбор: https://www.culture-of-china.com/goat-2027/${key}`,
        ja: `あなたの干支は ${name}。2027年: ${f.summary.ja || f.summary.en} 月ごと運勢: https://www.culture-of-china.com/goat-2027/${key}`,
        en: `Your sign is ${name}. 2027: ${f.summary.en} Full month-by-month: https://www.culture-of-china.com/goat-2027/${key}`,
      };
      return ZL[lang] ?? ZL.en;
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
    case "subscribe_email": {
      const ok = await prisma.subscriber.upsert({
        where: { email: a.email },
        update: { source: "chat-bot" },
        create: { email: a.email, source: "chat-bot" },
      }).then(() => true).catch(() => false);
      const L = {
        zh: ok ? "订好了!以后重要运势和日卦会发到这个邮箱,随时可以退订。" : "订阅没成功,稍后再试?或者直接到 /goat-2027 订阅月运。",
        ru: ok ? "Готово! Важные прогнозы и гексаграмма дня будут приходить на этот адрес. Отписаться можно в любой момент." : "Не получилось — попробуйте позже или подпишитесь на /goat-2027.",
        ja: ok ? "登録しました!大切な運勢と日々の卦をこのアドレスにお届けします。いつでも解除できます。" : "登録できませんでした。後でもう一度、または /goat-2027 で月運を購読できます。",
        en: ok ? "Done! Key fortunes and the daily hexagram will land in this inbox. Unsubscribe anytime." : "That didn't go through — try again later, or subscribe to monthly fortunes at /goat-2027.",
      };
      return L[lang] ?? L.en;
    }
    case "naming_generate": {
      const d = a.date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!d) return lang === "zh" ? "出生日期格式没读出来,给我 YYYY-MM-DD。" : "I could not read the birth date — send it as YYYY-MM-DD.";
      const input = { gender: a.gender, birthYear: +d[1], birthMonth: +d[2], birthDay: +d[3], birthHour: a.hour || 8 };
      try {
        const r = await generateNames(input, true);
        const names = (r.options ?? []).slice(0, 3);
        if (!names.length) return lang === "zh" ? "名字没生成成功,稍后再试。" : "Name generation failed — try again in a moment.";
        const purchase = await prisma.purchase.create({
          data: {
            checkoutId: crypto.randomUUID(),
            type: "naming",
            input: JSON.stringify(input),
            status: "completed",
            paid: false,
            fingerprint: "chat:" + Date.now().toString(36),
            result: JSON.stringify(r),
          },
        });
        const preview = names.map((n: { characters?: string; pinyin?: string; meaning?: string }, i: number) => (i + 1) + ". " + (n.characters ?? "") + " " + (n.pinyin ?? "") + " — " + (n.meaning ?? "").slice(0, 60)).join("\n");
        const head = lang === "zh" ? "按你的出生信息,前三个候选:" : lang === "ru" ? "Топ-3 варианта по вашим данным:" : lang === "ja" ? "あなたの生年月日から、候補トップ3:" : "Top 3 candidates from your birth data:";
        const unlock = lang === "zh" ? "\n\n想解锁完整五个名字+八字故事?点这里直达支付页(首单 $1.99):" : lang === "ru" ? "\n\nПолные 5 имён с историей — оплатите и читайте сразу (первое чтение $1.99):" : lang === "ja" ? "\n\n5つの名前と物語をすべて見るには(初回 $1.99):" : "\n\nUnlock all 5 names with their stories (first reading $1.99):";
        return head + "\n" + preview + unlock + "\nhttps://www.culture-of-china.com/quick-pay/naming?purchase_id=" + purchase.id;
      } catch {
        return lang === "zh" ? "生成时出了点问题,直接到 /naming 试试。" : "Something hiccupped — head to /naming and try there.";
      }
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
