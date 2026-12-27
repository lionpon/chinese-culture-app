import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { buildPayPalCheckoutUrl } from "@/lib/paypal";
import { createHash } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 租户升级(方案A收益): 校验 token → 建 $9.9 月卡订单 → PayPal
// 付费后 webhook 标记 paid; 配额判定按「近30天是否有 paid tenant-plan 订单」推导,无需改租户表
export async function POST(req: NextRequest) {
  const { token, email } = await req.json().catch(() => ({}));
  if (!token || typeof token !== "string") return NextResponse.json({ error: "token required" }, { status: 400 });
  const hash = createHash("sha256").update(token).digest("hex");
  const row = await prisma.apiToken.findUnique({ where: { tokenHash: hash } });
  if (!row) return NextResponse.json({ error: "invalid_token" }, { status: 401 });
  const tenant = await prisma.apiTenant.findUnique({ where: { tenantKey: row.tenantKey } });
  if (!tenant) return NextResponse.json({ error: "tenant_missing" }, { status: 404 });
  try {
    const purchase = await prisma.purchase.create({
      data: {
        checkoutId: crypto.randomUUID(),
        type: "tenant-plan",
        input: JSON.stringify({ tenantKey: tenant.tenantKey, email: email || "" }),
        status: "pending",
        paid: false,
        fingerprint: row.tenantKey,
        result: "{}",
      },
    });
    const url = buildPayPalCheckoutUrl(purchase.id, "tenant-plan", 9.9, { cancelReturn: `${process.env.NEXT_PUBLIC_APP_URL || "https://www.culture-of-china.com"}/speaker/upgrade` });
    return NextResponse.json({ ok: true, url });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
