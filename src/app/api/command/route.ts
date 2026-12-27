import { NextRequest, NextResponse } from "next/server";
import { executeCapability, CAPABILITIES } from "@/lib/manifest";
import { SPEAKER_LANGS } from "@/lib/speaker-i18n";
import { prisma } from "@/lib/db";
import { createHash } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 渠道统一收口(voicebox 模式): 音箱/WhatsApp/App 调此端点执行能力
// 可选鉴权: 设置了 CHANNEL_TOKEN 环境变量后,请求必须带 ?token=<CHANNEL_TOKEN>

// 语音友好提示(五语言: 中/英/俄/日/乌; 中文面向海外华人)。骨架读 j.reply || j.error,
// 因此 402/429 带 reply 时音箱直接朗读本段文案,已部署骨架零改动受益。
const EXPIRY_REPLY: Record<string, string> = {
  zh: "试用或月卡已到期。请到官网续费:www.culture-of-china.com/speaker/upgrade",
  en: "Your trial or plan has expired. Renew at www.culture-of-china.com/speaker/upgrade",
  ru: "Пробный период или план истёк. Продлите на www.culture-of-china.com/speaker/upgrade",
  ja: "トライアルまたは月額プランの有効期限が切れました。www.culture-of-china.com/speaker/upgrade で更新してください",
  uk: "Пробний період або план завершився. Продовжте на www.culture-of-china.com/speaker/upgrade",
};
const LIMIT_FREE_REPLY: Record<string, string> = {
  zh: "今日免费次数已用完。升级商用月卡:www.culture-of-china.com/speaker/upgrade",
  en: "You've used today's free quota. Upgrade to the commercial plan: www.culture-of-china.com/speaker/upgrade",
  ru: "Сегодняшний бесплатный лимит исчерпан. Коммерческий план: www.culture-of-china.com/speaker/upgrade",
  ja: "本日の無料クォータを使い切りました。商用プランへ: www.culture-of-china.com/speaker/upgrade",
  uk: "Сьогоднішня безкоштовна квота вичерпана. Комерційний план: www.culture-of-china.com/speaker/upgrade",
};
const LIMIT_PAID_REPLY: Record<string, string> = {
  zh: "今日使用次数已用完,请明天再来。",
  en: "You've reached today's limit. Please come back tomorrow.",
  ru: "Лимит на сегодня исчерпан. Заходите завтра.",
  ja: "本日の利用回数の上限に達しました。明日またお試しください。",
  uk: "Сьогоднішній ліміт вичерпано. Заходьте завтра.",
};
function pickReply(map: Record<string, string>, lang: string): string {
  return map[lang] ?? map.en;
}
// 升级链接自动带语言参数 → 升级页与语音提示同语言(五语言页已上线)
function upgradeUrl(lang: string): string {
  const l = (SPEAKER_LANGS as readonly string[]).includes(lang) ? lang : "en";
  return `https://www.culture-of-china.com/speaker/upgrade?lang=${l}`;
}

export async function POST(req: NextRequest) {
  // 提前解析 body 拿 lang,保证 402/429 的语音提示跟随请求语言
  const body = await req.json().catch(() => ({}));
  const lang: string = typeof body?.lang === "string" ? body.lang : "en";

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
      // 试用政策(12/27 用户定): 10次/天 + 7天窗口(自签发), 先到先停
      const trialDays = (Date.now() - new Date(tenant.createdAt).getTime()) / 86400000;
      if (trialDays > 7) {
        return NextResponse.json({ error: "trial_expired", reply: pickReply(EXPIRY_REPLY, lang), upgrade: upgradeUrl(lang) }, { status: 402 });
      }
      limit = 10;
    }
  } else {
    const configured = process.env.CHANNEL_TOKEN;
    if (configured && token !== configured) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  // 2. 租户日配额(免费 10/付费 2000,持久化计数)
  if (tenantKey) {
    const today = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
    const usage = await prisma.apiUsage.upsert({
      where: { tenantKey_date: { tenantKey, date: today } },
      update: { count: { increment: 1 } },
      create: { tenantKey, date: today, count: 1 },
    });
    if (usage.count > limit) {
      const reply = limit >= 2000 ? pickReply(LIMIT_PAID_REPLY, lang) : pickReply(LIMIT_FREE_REPLY, lang);
      return NextResponse.json({ error: "daily_limit", reply, limit, tenant: tenantKey, upgrade: upgradeUrl(lang) }, { status: 429 });
    }
  }

  const { capability, args = {} } = body as { capability?: string; args?: Record<string, string> };
  if (!capability || !CAPABILITIES.some(c => c.id === capability)) {
    return NextResponse.json({ error: "unknown_capability", capabilities: CAPABILITIES.map(c => c.id) }, { status: 400 });
  }
  const text = await executeCapability(capability, args, lang as "zh" | "ru" | "ja" | "en");
  if (text === null) return NextResponse.json({ error: "bad_args" }, { status: 400 });
  return NextResponse.json({ reply: text, capability });
}
