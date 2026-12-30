import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendDailyHexagramEmailForTimezone } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 每日一卦按时区发送(12/30 用户定): GitHub Actions 每小时整点后 5 分触发。
// 对每个订阅者时区: 本地时间 ≥ 9:00 且当天未发过 → 发送该时区批次。
// (Date, timezone) 唯一去重保证每天每时区最多一封; ≥9 的判定保证整点触发延迟也不漏发。
export async function GET() {
  const now = new Date();
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const dateStr = now.toISOString().slice(0, 10);

  const subs = await prisma.subscriber.findMany({
    where: { active: true },
    select: { timezone: true },
    distinct: ["timezone"],
  });

  const results: { timezone: string; sent: boolean | string; localHour?: number }[] = [];
  for (const { timezone } of subs) {
    const m = timezone.match(/^([+-])(\d{2}):(\d{2})$/);
    if (!m) { results.push({ timezone, sent: "invalid_tz" }); continue; }
    const offsetMinutes = (m[1] === "-" ? -1 : 1) * (parseInt(m[2], 10) * 60 + parseInt(m[3], 10));
    const localMinutes = (utcMinutes + offsetMinutes + 1440) % 1440;
    const localHour = Math.floor(localMinutes / 60);
    // 发送窗口 = 当地 9:00-11:59(错过窗口当天不补发,不打扰客户)
    if (localHour < 9 || localHour > 11) {
      results.push({ timezone, sent: false, localHour });
      continue;
    }
    try {
      const ok = await sendDailyHexagramEmailForTimezone(timezone, dateStr);
      results.push({ timezone, sent: ok });
    } catch (err) {
      results.push({ timezone, sent: "error:" + String(err).slice(0, 60) });
    }
  }
  return NextResponse.json({ utc: now.toISOString(), results });
}
