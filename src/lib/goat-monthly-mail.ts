// 月运订阅推送 — 每月 1 日(北京)按生肖发送当月运势; GoatMailLog(monthKey 主键)幂等去重
import { prisma } from "@/lib/db";
import { goatFortunes } from "@/data/goat-2027";

export async function sendGoatMonthlyFortunes(): Promise<Record<string, unknown>> {
  const bj = new Date(Date.now() + 8 * 3600_000);
  const monthKey = `${bj.getUTCFullYear()}-${String(bj.getUTCMonth() + 1).padStart(2, "0")}`;
  if (bj.getUTCDate() !== 1) return { waiting: monthKey };

  const existing = await prisma.goatMailLog.findUnique({ where: { monthKey } });
  if (existing) return { skipped: monthKey };

  const monthIdx = (bj.getUTCFullYear() - 2027) * 12 + (bj.getUTCMonth() + 1 - 2);
  const resendApiKey = process.env.RESEND_API_KEY;
  let sent = 0;
  const perSign: Record<string, number> = {};

  for (const [zodiacKey, f] of Object.entries(goatFortunes)) {
    const subs = await prisma.subscriber.findMany({ where: { zodiac: zodiacKey, active: true } });
    if (subs.length === 0) continue;
    const m = monthIdx >= 0 && monthIdx < 12 ? f.months[monthIdx].en : null;
    const text = m
      ? `${f.animal} — Monthly Fortune (${monthKey})\n\nCareer: ${m.career}\nLove: ${m.love}\nWealth: ${m.wealth}\nHealth: ${m.health}\n\nLucky months: ${f.luckyMonths.en}\n\nFull guide: https://www.culture-of-china.com/goat-2027/${zodiacKey}`
      : `${f.animal} — Year of the Goat 2027\n\n${f.summary.en}\n\nLucky months: ${f.luckyMonths.en}\n\nFull guide: https://www.culture-of-china.com/goat-2027/${zodiacKey}`;
    if (resendApiKey) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendApiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "Chinese Culture Studio <noreply@culture-of-china.com>",
          to: subs.map(s => s.email),
          subject: `${f.animal} Monthly Fortune — ${monthKey}`,
          text,
        }),
        signal: AbortSignal.timeout(15_000),
      }).catch(() => {});
    }
    sent += subs.length;
    perSign[zodiacKey] = subs.length;
  }

  await prisma.goatMailLog.create({ data: { monthKey } });
  return { sent, monthKey, perSign };
}
