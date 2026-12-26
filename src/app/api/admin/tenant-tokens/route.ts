import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { randomBytes, createHash } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 超管专用: 多租户 API 服务管理(签发 token 只返回一次明文,库中只存哈希)
const PLANS: Record<string, number> = { free: 100, paid: 2000 };

function auth(req: NextRequest): boolean {
  const t = req.headers.get("x-admin-token");
  return !!process.env.ADMIN_TOKEN && t === process.env.ADMIN_TOKEN;
}

export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const tenants = await prisma.apiTenant.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ tenants: tenants.map(t => ({ tenantKey: t.tenantKey, name: t.name, plan: t.plan, dailyLimit: t.dailyLimit, active: t.active, createdAt: t.createdAt })) });
}

export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { action, tenantKey, name, plan, label } = await req.json().catch(() => ({}));
  try {
    if (action === "create") {
      if (!tenantKey || !name) return NextResponse.json({ error: "tenantKey+name required" }, { status: 400 });
      const dailyLimit = PLANS[plan] ?? 100;
      await prisma.apiTenant.upsert({ where: { tenantKey }, update: { name, plan: plan ?? "free", dailyLimit }, create: { tenantKey, name, plan: plan ?? "free", dailyLimit } });
      return NextResponse.json({ ok: true });
    }
    if (action === "issue") {
      if (!tenantKey) return NextResponse.json({ error: "tenantKey required" }, { status: 400 });
      const tenant = await prisma.apiTenant.findUnique({ where: { tenantKey } });
      if (!tenant) return NextResponse.json({ error: "tenant not found" }, { status: 404 });
      const raw = randomBytes(24).toString("hex");
      const tokenHash = createHash("sha256").update(raw).digest("hex");
      await prisma.apiToken.create({ data: { tokenHash, tenantKey, label: label ?? "" } });
      return NextResponse.json({ ok: true, token: raw, note: "仅显示一次,库中只存哈希" });
    }
    if (action === "revoke") {
      const { tokenHash } = await req.json().catch(() => ({}));
      if (!tokenHash) return NextResponse.json({ error: "tokenHash required" }, { status: 400 });
      await prisma.apiToken.deleteMany({ where: { tokenHash } });
      return NextResponse.json({ ok: true });
    }
    if (action === "suspend" || action === "activate") {
      await prisma.apiTenant.update({ where: { tenantKey }, data: { active: action === "activate" } });
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "unknown action", actions: ["create", "issue", "revoke", "suspend", "activate"] }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
