import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 超管专用: 机器人会话审计(谁从哪来、聊了什么)
export async function GET(req: NextRequest) {
  const t = req.headers.get("x-admin-token");
  if (!process.env.ADMIN_TOKEN || t !== process.env.ADMIN_TOKEN) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const sessions = await prisma.$queryRawUnsafe<{
      sessionid: string; count: number; country: string; referrer: string; page: string;
      lang: string; lastat: Date; firstmsg: string;
    }[]>(`
      SELECT "sessionId" AS sessionid, count(*)::int AS count,
             max("country") AS country, max("referrer") AS referrer, max("page") AS page,
             max("lang") AS lang, max("createdAt") AS lastat,
             (SELECT text FROM "ChatLog" c2 WHERE c2."sessionId" = c."sessionId" AND role='user' ORDER BY "createdAt" LIMIT 1) AS firstmsg
      FROM "ChatLog" c
      WHERE "createdAt" > now() - interval '30 days'
      GROUP BY "sessionId"
      ORDER BY lastat DESC
      LIMIT 20`);
    const detail = await prisma.$queryRawUnsafe<{ sessionid: string; role: string; text: string; at: Date }[]>(`
      SELECT "sessionId" AS sessionid, role, text, "createdAt" AS at
      FROM "ChatLog"
      WHERE "sessionId" IN (SELECT "sessionId" FROM "ChatLog" WHERE "createdAt" > now() - interval '30 days' GROUP BY "sessionId" ORDER BY max("createdAt") DESC LIMIT 20)
      ORDER BY "createdAt"`);
    const bySession: Record<string, { role: string; text: string; at: Date }[]> = {};
    for (const d of detail) (bySession[d.sessionid] ??= []).push({ role: d.role, text: d.text, at: d.at });
    return NextResponse.json({ sessions: sessions.map(s => ({ ...s, messages: (bySession[s.sessionid] ?? []).slice(-12) })) });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
