import { NextRequest, NextResponse } from "next/server";
import { executeCapability, CAPABILITIES } from "@/lib/manifest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 渠道统一收口(voicebox 模式): 音箱/WhatsApp/App 调此端点执行能力
// 可选鉴权: 设置了 CHANNEL_TOKEN 环境变量后,请求必须带 ?token=<CHANNEL_TOKEN>
export async function POST(req: NextRequest) {
  const configured = process.env.CHANNEL_TOKEN;
  const token = req.nextUrl.searchParams.get("token");
  if (configured && token !== configured) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const { capability, args = {}, lang = "en" } = body as { capability?: string; args?: Record<string, string>; lang?: "zh" | "ru" | "ja" | "en" };
  if (!capability || !CAPABILITIES.some(c => c.id === capability)) {
    return NextResponse.json({ error: "unknown_capability", capabilities: CAPABILITIES.map(c => c.id) }, { status: 400 });
  }
  const text = executeCapability(capability, args, lang);
  if (text === null) return NextResponse.json({ error: "bad_args" }, { status: 400 });
  return NextResponse.json({ reply: text, capability });
}
