import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 超管专用: 机器人使用统计(不对外,仅 admin)
export async function GET(req: NextRequest) {
  const auth = req.headers.get("x-admin-token");
  if (!process.env.ADMIN_TOKEN || auth !== process.env.ADMIN_TOKEN) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const BJ = `("createdAt" + interval '8 hours')`;
    const today = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
    const [opens, messages, todayOpens, todayMessages] = await Promise.all([
      prisma.visit.count({ where: { page: "__click__:bot_open" } }),
      prisma.visit.count({ where: { page: "__click__:bot_message_sent" } }),
      prisma.$queryRawUnsafe<{ n: number }[]>(`SELECT count(*)::int AS n FROM "Visit" WHERE page='__click__:bot_open' AND to_char(${BJ},'YYYY-MM-DD') = '${today}'`),
      prisma.$queryRawUnsafe<{ n: number }[]>(`SELECT count(*)::int AS n FROM "Visit" WHERE page='__click__:bot_message_sent' AND to_char(${BJ},'YYYY-MM-DD') = '${today}'`),
    ]);
    const [sweeper, aiBot, blocked, sweeper24, blocked24] = await Promise.all([
      prisma.visit.count({ where: { uaClass: "sweeper" } }),
      prisma.visit.count({ where: { uaClass: "ai-bot" } }),
      prisma.visit.count({ where: { uaClass: "blocked" } }),
      prisma.$queryRawUnsafe<{ n: number }[]>(`SELECT count(*)::int AS n FROM "Visit" WHERE uaClass='sweeper' AND "createdAt" > now() - interval '24 hours'`),
      prisma.$queryRawUnsafe<{ n: number }[]>(`SELECT count(*)::int AS n FROM "Visit" WHERE uaClass='blocked' AND "createdAt" > now() - interval '24 hours'`),
    ]);
    return NextResponse.json({ opens, messages, todayOpens: todayOpens[0]?.n ?? 0, todayMessages: todayMessages[0]?.n ?? 0, crawler: { sweeper, aiBot, blocked, sweeper24: sweeper24[0]?.n ?? 0, blocked24: blocked24[0]?.n ?? 0 } });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
