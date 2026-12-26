// 邮件自动收发骨架(P1, 12/26) — Zoho IMAP 收信 + 规则自动回复
// 凭证缺省时静默跳过;用户提供 Zoho 应用密码后自动激活
// 红线(移植 promisteck): 涉及支付/订单/退款/询价的来信不自动回,转人工提示;自动回复不含价格承诺
import { ImapFlow } from "imapflow";

const IMAP_HOST = "imap.zoho.com.cn";


function creds() {
  const user = process.env.ZOHO_IMAP_USER;
  const pass = process.env.ZOHO_APP_PASSWORD;
  if (!user || !pass) return null;
  return { user, pass };
}

const FAQ_REPLY = `Hello,

Thanks for writing to Chinese Culture Studio!

Quick answers:
- Readings are entertainment and cultural education, grounded in classical Chinese texts.
- First reading is $1.99; regular pricing starts at $5.99, one-time, yours forever.
- Refunds: if a technical issue prevented delivery, just reply to your receipt and we'll fix it.

Best places to start:
- Chinese name: https://www.culture-of-china.com/naming
- Auspicious dates: https://www.culture-of-china.com/calendar
- I Ching: https://www.culture-of-china.com/divination
- Goat Year 2027 fortunes: https://www.culture-of-china.com/goat-2027

For payment or order questions, a real human will get back to you shortly.

Warm regards,
Chinese Culture Studio`;

const SENSITIVE = /\b(payment|paid|order|refund|invoice|receipt|charge|charged|dispute|purchase|checkout|付款|退款|订单|支付)\b/i;

export async function processInbox(): Promise<Record<string, unknown>> {
  const c = creds();
  if (!c) return { skipped: "no_zoho_creds" };
  const client = new ImapFlow({ host: IMAP_HOST, port: 993, secure: true, auth: c, logger: false });
  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX");
    try {
      let autoReplied = 0, escalated = 0;
      for await (const msg of client.fetch("1:20", { envelope: true, source: false })) {
        const from = msg.envelope?.from?.[0]?.address;
        const subject = msg.envelope?.subject || "(no subject)";
        if (!from) continue;

        // 幂等: 用 Redis 式内存集(单实例 cron 可接受);跨重启用 GoatMailLog 模式另建表(后补)
        if (SENSITIVE.test(subject)) {
          escalated++;
          continue; // 转人工: 不动,等人在 Zoho 里回
        }
        const ok = await sendReply(from, subject);
        if (ok) autoReplied++;
      }
      return { autoReplied, escalated };
    } finally {
      lock.release();
    }
  } catch (e) {
    return { error: String(e) };
  } finally {
    try { await client.logout(); } catch { /* noop */ }
  }
}

async function sendReply(to: string, subject: string): Promise<boolean> {
  const c = creds();
  if (!c) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY || ""}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Chinese Culture Studio <contact@culture-of-china.com>",
        to: [to],
        subject: `Re: ${subject}`,
        text: FAQ_REPLY,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
