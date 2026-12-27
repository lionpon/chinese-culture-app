import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 超管专用: 订阅用户统一管理(归笼)
function auth(req: NextRequest): boolean {
  const t = req.headers.get("x-admin-token");
  return !!process.env.ADMIN_TOKEN && t === process.env.ADMIN_TOKEN;
}

export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const subs = await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ subscribers: subs.map(s => ({ email: s.email, source: s.source, zodiac: s.zodiac, tenant: s.tenant, active: s.active, createdAt: s.createdAt })) });
}

export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { action, email, source, zodiac } = await req.json().catch(() => ({}));
  if (!email) return NextResponse.json({ error: "email required" }, { status: 400 });
  try {
    if (action === "deactivate") {
      await prisma.subscriber.updateMany({ where: { email }, data: { active: false } });
      return NextResponse.json({ ok: true });
    }
    if (action === "activate") {
      await prisma.subscriber.updateMany({ where: { email }, data: { active: true } });
      return NextResponse.json({ ok: true });
    }
    if (action === "delete") {
      await prisma.subscriber.deleteMany({ where: { email } });
      return NextResponse.json({ ok: true });
    }
    if (action === "update") {
      const data: Record<string, unknown> = {};
      if (source) data.source = source;
      if (zodiac) data.zodiac = zodiac;
      await prisma.subscriber.updateMany({ where: { email }, data });
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "unknown action", actions: ["deactivate", "activate", "delete", "update"] }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
