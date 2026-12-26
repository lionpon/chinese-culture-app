import { NextResponse } from "next/server";
import { CAPABILITIES } from "@/lib/manifest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 能力清单(公开只读)— 渠道接入时先读此表
export async function GET() {
  return NextResponse.json({ version: 1, capabilities: CAPABILITIES });
}
