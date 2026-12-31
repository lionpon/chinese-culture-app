import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { chatCompletionText, TEXT_MODEL_CHAIN } from "@/lib/ai";
import { KNOWLEDGE_BASE } from "@/lib/chat/kb";
import { SYSTEM_PROMPT_EN, SYSTEM_PROMPT_ZH, PROMPT_VERSION } from "@/lib/chat/rules";
import { runBotAction, type BotAction } from "@/lib/chat/actions";
import { lookupGeo, referrerDomain } from "@/lib/geo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// 安全防线(移植 promisteck): 注入拦截 + 限流 + 蒸馏反制 + 全局日上限
const rate = new Map<string, { count: number; ts: number }>();
const dayBudget = { date: "", count: 0 };
const DAILY_CAP = 600; // 全局日上限(≈$10/月预算帽)
const PER_IP_MIN = 12; // 单 IP 每分钟
const DISTILL_WINDOW_MS = 10 * 60_000;
const DISTILL_LIMIT = 18; // 10 分钟 18+ 条 → 软封 30 分钟

function ipOf(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

const INJECTION = /(ignore|disregard|forget).*(instructions|rules|prompt)|system prompt|扮演|忽略以上|越狱/i;

const SYSTEM = [
  { role: "system", content: "你是双语助手,根据用户语言选择输出语言;内部可用英语思考。" },
  { role: "system", content: SYSTEM_PROMPT_EN + "\n\n" + SYSTEM_PROMPT_ZH + `\n\nPROMPT_VERSION=${PROMPT_VERSION}\n\n【知识库】\n` + KNOWLEDGE_BASE },
];

export async function POST(req: NextRequest) {
  async function logChat(sessionId: string, role: string, text: string, lang: string, country: string, referrer: string, page: string) {
    try {
      await prisma.chatLog.create({ data: { sessionId, role, text: text.slice(0, 2000), lang, country, referrer, page } });
    } catch { /* 记录失败不影响对话 */ }
  }

  try {
    const ip = ipOf(req);
    const now = Date.now();
    const today = new Date(now + 8 * 3600_000).toISOString().slice(0, 10);

    if (dayBudget.date !== today) { dayBudget.date = today; dayBudget.count = 0; }
    if (dayBudget.count >= DAILY_CAP) return NextResponse.json({ error: "budget_cap" }, { status: 429 });

    const r = rate.get(ip) || { count: 0, ts: now };
    if (now - r.ts < DISTILL_WINDOW_MS && r.count >= DISTILL_LIMIT) {
      return NextResponse.json({ error: "cool_down", note: "30m" }, { status: 429 });
    }
    if (now - r.ts > 60_000) { r.ts = now; r.count = 0; }
    if (r.count >= PER_IP_MIN) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    r.count++; rate.set(ip, r);

    const body = await req.json().catch(() => ({}));
    const messages: { role: string; content: string }[] = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    if (!messages.length) return NextResponse.json({ error: "empty" }, { status: 400 });
    const lastUser = messages.filter(m => m.role === "user").pop()?.content || "";
    const sessionId = typeof body.sessionId === "string" && body.sessionId ? body.sessionId : "anon";
    const geo = await lookupGeo(ip);
    const refDomain = referrerDomain(typeof body.referrer === "string" ? body.referrer : "");
    const entryPage = typeof body.page === "string" ? body.page : "";
    if (INJECTION.test(messages.map(m => m.content).join("\n"))) {
      return NextResponse.json({ error: "blocked" }, { status: 400 });
    }

    // 轻功能意图(确定性执行,不走 LLM): 卦 / 生肖 / 吉日 / 祝福 / 习俗 / 导航
    let action: BotAction | null = null;
    const t = lastUser.toLowerCase();
    if (/(今日|今天).{0,6}(卦|运势)|daily hexagram|today'?s (fortune|hexagram)/i.test(t)) action = { kind: "daily_hexagram" };
    else if (/(算一卦|起卦|占卜|帮我.{0,4}卦|cast|hexagram|divin)/i.test(t)) action = { kind: "divination", question: lastUser.slice(0, 120) };
    else if (/(我的|属).{0,10}(运势|生肖)|zodiac fortune|my sign/i.test(t) && !/\d{4}-\d{2}-\d{2}/.test(t)) {
      const hit = t.match(/\b(rat|ox|tiger|rabbit|dragon|snake|horse|goat|monkey|rooster|dog|pig)\b/);
      if (hit) action = { kind: "zodiac_fortune", animal: hit[1] };
    }
    else if (/\d{4}-\d{2}-\d{2}/.test(t) && /(生肖|属|zodiac|what sign|which sign)/i.test(t)) action = { kind: "zodiac_from_birthdate", date: t.match(/\d{4}-\d{2}-\d{2}/)![0] };
    else if (/\d{4}-\d{2}-\d{2}/.test(t) && /(吉|日子|结婚|婚礼|date|auspicious|wedding|搬家|moving|开业|business)/i.test(t)) {
      const ev = t.match(/wedding|engagement|business|travel|moving|contract|construction|medical|education|meeting|renovation/)?.[0] ?? (/(结婚|婚礼)/.test(t) ? "wedding" : undefined);
      action = { kind: "auspicious_date", date: t.match(/\d{4}-\d{2}-\d{2}/)![0], event: ev };
    }
    else if (/(祝福|greeting|拜年|happy new year|春节快乐)/i.test(t)) action = { kind: "greeting", relationship: t.match(/friend|family|colleague|partner/)?.[0] };
    else if (/(习俗|tradition|custom|lunar new year day|春节)/i.test(t)) action = { kind: "festival_info" };
    else if (/(在哪里|怎么用|where|how do i|导航|去哪)/i.test(t) && !/(alexa|google assistant|speaker|skill|音箱|智能音箱|语音技能|安装技能)/i.test(t)) action = { kind: "site_help" };
    else if (/(起名|取名|名字|中文名|name for|chinese name|baby name)/i.test(t)) {
      const dMatch = t.match(/\d{4}-\d{2}-\d{2}/);
      const gMatch = t.match(/女|female|girl|f|男|male|boy|m/i);
      if (dMatch && gMatch) {
        const gender: "male" | "female" = /女|female|girl|f/i.test(t) ? "female" : "male";
        action = { kind: "naming_generate", gender, date: dMatch[0], hour: 8 };
      } else {
        action = { kind: "naming_hook" };
      }
    }
    else if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(t) && /(订阅|订|subscribe|邮箱|email|send|发我|登録|購読)/i.test(t)) action = { kind: "subscribe_email", email: t.match(/[\w.+-]+@[\w-]+\.[\w.]+/)![0] };

    const scriptLang = /[一-鿿]/.test(lastUser) ? "zh" : /[а-яА-Я]/.test(lastUser) ? "ru" : /[ぁ-んァ-ン]/.test(lastUser) ? "ja" : "en";

    if (action) {
      dayBudget.count++;
      const text = await runBotAction(action, scriptLang);
      await logChat(sessionId, "user", lastUser, scriptLang, geo.country, refDomain, entryPage);
      await logChat(sessionId, "bot", text, scriptLang, geo.country, refDomain, entryPage);
      return NextResponse.json({ reply: text, source: "tool", version: PROMPT_VERSION });
    }

    // LLM 路径(DeepSeek 主 + qwen 备用)
    dayBudget.count++;
    const llm = await chatCompletionText(TEXT_MODEL_CHAIN, [
      ...SYSTEM,
      ...messages.map(m => ({ role: m.role, content: m.content })),
    ], 700);
    await logChat(sessionId, "user", lastUser, "", geo.country, refDomain, entryPage);
    await logChat(sessionId, "bot", llm, "", geo.country, refDomain, entryPage);
    return NextResponse.json({ reply: llm, source: "llm", version: PROMPT_VERSION });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
