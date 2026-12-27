import { NextRequest, NextResponse } from "next/server";
import { executeCapability, CAPABILITIES } from "@/lib/manifest";
import { prisma } from "@/lib/db";
import { createHash } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 渠道统一收口(voicebox 模式): 音箱/WhatsApp/App 调此端点执行能力
// 可选鉴权: 设置了 CHANNEL_TOKEN 环境变量后,请求必须带 ?token=<CHANNEL_TOKEN>
export async function POST(req: NextRequest) {
  // 1. 鉴权: Bearer 租户 token 优先(多租户托管); 其次 CHANNEL_TOKEN(站方自有渠道)
  let tenantKey: string | null = null;
  let limit = 100;
  const bearer = req.headers.get("authorization")?.replace(/^Bearer /i, "") || "";
  const token = req.nextUrl.searchParams.get("token");
  if (bearer) {
    const hash = createHash("sha256").update(bearer).digest("hex");
    const row = await prisma.apiToken.findUnique({ where: { tokenHash: hash } });
    if (!row) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    const tenant = await prisma.apiTenant.findUnique({ where: { tenantKey: row.tenantKey } });
    if (!tenant || !tenant.active) return NextResponse.json({ error: "tenant_suspended" }, { status: 403 });
    tenantKey = tenant.tenantKey;
    limit = tenant.dailyLimit;
    // 方案A收益: 近30天有 paid tenant-plan 订单 → 商用档
    const plan = await prisma.purchase.findFirst({
      where: { type: "tenant-plan", paid: true, createdAt: { gte: new Date(Date.now() - 30 * 86400_000) }, input: { contains: tenantKey } },
    });
    if (plan) { limit = 2000; } else {
      // 试用制(12/27 用户定): 未付费租户累计试用 20 次
      const trial = await prisma.apiUsage.aggregate({ where: { tenantKey }, _sum: { count: true } });
      const used = trial._sum.count ?? 0;
      if (used >= 20) {
        return NextResponse.json({ error: "trial_exhausted", used, upgrade: "https://www.culture-of-china.com/speaker/upgrade" }, { status: 402 });
      }
    }
  } else {
    const configured = process.env.CHANNEL_TOKEN;
    if (configured && token !== configured) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  // 2. 租户日配额(免费 100/付费 2000,持久化计数)
  if (tenantKey) {
    const today = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
    const usage = await prisma.apiUsage.upsert({
      where: { tenantKey_date: { tenantKey, date: today } },
      update: { count: { increment: 1 } },
      create: { tenantKey, date: today, count: 1 },
    });
    if (usage.count > limit) {
      return NextResponse.json({ error: "daily_limit", limit, tenant: tenantKey, upgrade: "https://www.culture-of-china.com/speaker/upgrade" }, { status: 429 });
    }
  }

  const body = await req.json().catch(() => ({}));
  const { capability, args = {}, lang = "en" } = body as { capability?: string; args?: Record<string, string>; lang?: "zh" | "ru" | "ja" | "en" };
  if (!capability || !CAPABILITIES.some(c => c.id === capability)) {
    return NextResponse.json({ error: "unknown_capability", capabilities: CAPABILITIES.map(c => c.id) }, { status: 400 });
  }
  const text = await executeCapability(capability, args, lang);
  if (text === null) return NextResponse.json({ error: "bad_args" }, { status: 400 });
  return NextResponse.json({ reply: text, capability });
}
