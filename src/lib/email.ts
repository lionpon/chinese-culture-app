import { BASE_URL } from "@/lib/config";
import { prisma } from "@/lib/db";
import { performDivination } from "@/lib/divination";
import { hexagramNameJa, hexagramNameRu } from "@/data/hexagram-names";
import {
  judgmentJa, judgmentRu,
  adviceJa, adviceRu,
} from "@/data/hexagram-content";
import { hexagramApplications } from "@/data/hexagram-applications";

function getDailyHexagram() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  const num1 = ((year + month + day) % 8) || 8;
  const num2 = ((year * month + day) % 8) || 8;
  const num3 = ((year + month * day) % 6) || 6;

  const result = performDivination({ method: "manual", numbers: [num1, num2, num3] });
  const id = result.mainHexagram.id;

  return {
    id: result.mainHexagram.id,
    nameZh: result.mainHexagram.nameZh,
    nameEn: result.mainHexagram.nameEn,
    pinyin: result.mainHexagram.pinyin,
    nameJa: hexagramNameJa[id] || result.mainHexagram.nameEn,
    nameRu: hexagramNameRu[id] || result.mainHexagram.nameEn,
    judgmentEn: result.mainHexagram.judgmentEn,
    judgmentJa: judgmentJa[id] || "",
    judgmentRu: judgmentRu[id] || "",
    advice: result.mainHexagram.advice,
    adviceJa: adviceJa[id] || "",
    adviceRu: adviceRu[id] || "",
  };
}

/**
 * 抢占式每日邮件名额 — `INSERT ... ON CONFLICT DO NOTHING` 原子去重。
 * 两个独立发送器（AutoDailyReport 首次页面渲染 / /api/cron 定时任务）并发调用时只有一方能抢到。
 * 表不存在或 DB 异常时返回 false（宁可不发也不重复发）。
 */
async function claimDailyEmailSlot(date: string, timezone: string): Promise<boolean> {
  try {
    const rows = await prisma.$queryRawUnsafe<{ date: string }[]>(
      `INSERT INTO "DailyEmailLog" ("date", "timezone") VALUES ('${date}', '${timezone}') ON CONFLICT ("date", "timezone") DO NOTHING RETURNING "date"`
    );
    return rows.length > 0;
  } catch (err) {
    console.error("[email] DailyEmailLog claim failed (skip send):", String(err));
    return false;
  }
}

/**
 * Sends the daily I Ching hexagram digest via Resend to subscribers of ONE timezone
 * (12/30 用户定: 每个订阅者在本地时间上午 9 点收到,互不打扰)。
 * Admin copy (CONTACT_EMAIL) 跟随东八区批次。
 * Dedup guard: 每 (UTC 日期, 时区) 最多一封 (DailyEmailLog 抢占)。
 */
export async function sendDailyHexagramEmailForTimezone(timezone: string, dateStr: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log("[email] Resend not configured — skipping daily digest");
    return false;
  }

  try {
    // 只取该时区的活跃订阅者
    let subscribers: { email: string }[] = [];
    try {
      subscribers = await prisma.subscriber.findMany({ select: { email: true }, where: { active: true, timezone } });
    } catch (dbErr) {
      console.error("[email] DB query failed:", String(dbErr));
      subscribers = [];
    }

    const allRecipients = new Set<string>();
    if (timezone === "+08:00") {
      const adminEmail = process.env.CONTACT_EMAIL;
      if (adminEmail) allRecipients.add(adminEmail);
    }
    for (const s of subscribers) allRecipients.add(s.email);

    if (allRecipients.size === 0) {
      console.log(`[email] No recipients in ${timezone} — skipping`);
      return false;
    }

    const recipientList = Array.from(allRecipients);
    console.log(`[email] tz=${timezone} sending to ${recipientList.length} subscriber(s)`);

    // 每 (日期, 时区) 仅一封: 抢占式去重
    const claimed = await claimDailyEmailSlot(dateStr, timezone);
    if (!claimed) {
      console.log(`[email] Digest already sent for ${dateStr}@${timezone} — skipping`);
      return false;
    }

    const h = getDailyHexagram();

    const langLabels: Record<string, string> = {
      en: "English", ru: "Русский", ja: "日本語", ko: "한국어",
    };

    const langData: Record<string, { name: string; judgment: string; advice: string }> = {
      en: { name: h.nameEn, judgment: h.judgmentEn || "", advice: h.advice || "" },
      ru: { name: h.nameRu || h.nameEn, judgment: h.judgmentRu || h.judgmentEn || "", advice: h.adviceRu || h.advice || "" },
      ja: { name: h.nameJa || h.nameEn, judgment: h.judgmentJa || h.judgmentEn || "", advice: h.adviceJa || h.advice || "" },
      ko: { name: h.nameJa || h.nameEn, judgment: h.judgmentJa || h.judgmentEn || "", advice: h.adviceJa || h.advice || "" },
    };

    const htmlLangSections = ["en", "ru", "ja", "ko"]
      .map((lang) => {
        const d = langData[lang];
        const path = lang === "en" ? "" : `/${lang}`;
        // 今日应用(12/30 用户定: 理念联系实际,工作/生活各一段); ko 复用 ja
        const appLang = lang === "ko" ? "ja" : lang;
        const app = hexagramApplications[h.id]?.[appLang as "zh" | "en" | "ru" | "ja"];
        return [
          `<h3 style="margin:16px 0 8px;color:#5c3a28">${langLabels[lang]}: ${h.nameZh} — ${d.name}</h3>`,
          `<p style="margin:4px 0;color:#8b7355;font-style:italic">"${d.judgment.slice(0, 200)}"</p>`,
          `<p style="margin:4px 0;color:#3d2b1f">${d.advice.slice(0, 300)}...</p>`,
          `<p style="margin:6px 0 0;color:#5c3a28">💼 ${app?.work || ""}</p>`,
          `<p style="margin:2px 0;color:#5c3a28">🏡 ${app?.life || ""}</p>`,
          `<p style="margin:8px 0"><a href="${BASE_URL}${path}/daily/${dateStr}" style="color:#5c3a28">Full reading →</a></p>`,
        ].join("\n");
      })
      .join('\n<hr style="border:0;border-top:1px solid #e8d5b0;margin:16px 0">\n');

    // AI tools promotion section
    const toolsHtml = `
<hr style="border:0;border-top:2px solid #c4a882;margin:20px 0">
<h2 style="color:#3d2b1f;text-align:center">🆕 Try Our Free AI Tools</h2>
<table style="width:100%;border-collapse:collapse;margin:12px 0">
  <tr>
    <td style="padding:8px;text-align:center;width:50%">
      <a href="${BASE_URL}/tools/zodiac-match" style="display:block;padding:12px 8px;background:#fff5f5;border-radius:12px;text-decoration:none;color:#9B4A3A;font-weight:bold;border:1px solid #fecaca">💕 Zodiac Love Match<br><span style="font-size:12px;font-weight:normal;color:#8b7355">Check compatibility</span></a>
    </td>
    <td style="padding:8px;text-align:center;width:50%">
      <a href="${BASE_URL}/tools/dream-ai" style="display:block;padding:12px 8px;background:#fefce8;border-radius:12px;text-decoration:none;color:#854d0e;font-weight:bold;border:1px solid #fde68a">🔮 AI Dream Decoder<br><span style="font-size:12px;font-weight:normal;color:#8b7355">Decode your dreams</span></a>
    </td>
  </tr>
  <tr>
    <td style="padding:8px;text-align:center;width:50%">
      <a href="${BASE_URL}/tools/daily-fortune" style="display:block;padding:12px 8px;background:#f5f3ff;border-radius:12px;text-decoration:none;color:#6d28d9;font-weight:bold;border:1px solid #ddd6fe">🔮 Daily Fortune<br><span style="font-size:12px;font-weight:normal;color:#8b7355">Today's prediction</span></a>
    </td>
    <td style="padding:8px;text-align:center;width:50%">
      <a href="${BASE_URL}/tools/name-preview" style="display:block;padding:12px 8px;background:#f0fdf4;border-radius:12px;text-decoration:none;color:#166534;font-weight:bold;border:1px solid #bbf7d0">✨ Chinese Name Preview<br><span style="font-size:12px;font-weight:normal;color:#8b7355">Find your name</span></a>
    </td>
  </tr>
</table>`;

    const html = `<!DOCTYPE html>
<html>
<body style="font-family:Georgia,serif;max-width:600px;margin:0 auto;padding:20px;background:#faf7f2">
  <h2 style="color:#3d2b1f;text-align:center">☯️ Daily I Ching — ${dateStr}</h2>
  <p style="text-align:center;color:#8b7355">Today's hexagram from the Book of Changes</p>
  ${htmlLangSections}
  ${toolsHtml}
  <hr style="border:0;border-top:1px solid #e8d5b0;margin:16px 0">
  <p style="text-align:center;color:#8b7355;font-size:12px">
    <a href="${BASE_URL}" style="color:#5c3a28">Chinese Culture Studio</a> —
    <a href="${BASE_URL}/divination" style="color:#5c3a28">Cast your own hexagram</a> —
    <a href="${BASE_URL}/about" style="color:#5c3a28">Unsubscribe info</a>
  </p>
</body>
</html>`;

    const text = `☯️ Daily I Ching — ${dateStr}\n\nToday's hexagram: ${h.nameZh} — ${h.nameEn}\n"${h.judgmentEn?.slice(0, 200) || ""}"\n\n${h.advice?.slice(0, 300) || ""}...\n\n🆕 Free AI Tools:\n💕 Love Match: ${BASE_URL}/tools/zodiac-match\n🔮 Dream AI: ${BASE_URL}/tools/dream-ai\n🔮 Fortune: ${BASE_URL}/tools/daily-fortune\n✨ Names: ${BASE_URL}/tools/name-preview\n\n---\n${BASE_URL}`;

    // Resend allows batch send with `to` array (max 1000)
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Chinese Culture Studio <noreply@culture-of-china.com>",
        to: recipientList,
        subject: `☯️ Daily I Ching: ${h.nameZh} — ${h.nameEn} (${dateStr})`,
        text,
        html,
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("[email] Resend API error:", err);
      return false;
    }

    console.log(`[email] Daily digest sent to ${recipientList.length} recipient(s)`);
    return true;
  } catch (err) {
    console.error("[email] Error:", err instanceof Error ? err.message : String(err));
    return false;
  }
}

const RECOVERY_PAGES: Record<string, string> = {
  naming: "/naming",
  calendar: "/calendar",
  divination: "/divination",
  "dream-interpretation": "/dream-interpretation",
};

/**
 * Abandoned-cart recovery email — sent once (caller marks
 * `recoveryEmailSent` in the purchase input) when an unpaid pending order
 * expires to `abandoned`. The link returns the buyer to their free preview
 * (paywall CTA still in front of them) when the order came from an unlock.
 */
export async function sendUnlockRecoveryEmail(opts: {
  to: string;
  type: string;
  unlockFrom?: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log("[email] Resend not configured — skipping recovery email");
    return false;
  }

  const { to, type, unlockFrom } = opts;
  const resumeUrl = unlockFrom
    ? `${BASE_URL}/success?purchase_id=${unlockFrom}&free=1`
    : `${BASE_URL}${RECOVERY_PAGES[type] || "/"}`;

  const html = `<!DOCTYPE html>
<html>
<body style="font-family:Georgia,serif;max-width:600px;margin:0 auto;padding:20px;background:#faf7f2">
  <h2 style="color:#3d2b1f;text-align:center">Your reading is waiting</h2>
  <p style="color:#3d2b1f">You started a reading at Chinese Culture Studio but didn't finish unlocking it. Your preview is still saved — one click and it's yours.</p>
  <p style="text-align:center;margin:24px 0">
    <a href="${resumeUrl}" style="display:inline-block;padding:12px 28px;background:#c4a882;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold">Continue my reading →</a>
  </p>
  <p style="color:#8b7355;font-size:13px">Your reading is personalized from your original input. For entertainment purposes only.</p>
  <hr style="border:0;border-top:1px solid #e8d5b0;margin:16px 0">
  <p style="text-align:center;color:#8b7355;font-size:12px"><a href="${BASE_URL}" style="color:#5c3a28">Chinese Culture Studio</a></p>
</body>
</html>`;

  const text = `Your reading is waiting.\n\nYou started a reading at Chinese Culture Studio but didn't finish unlocking it. Your preview is still saved:\n\n${resumeUrl}\n\nFor entertainment purposes only.\n\n— Chinese Culture Studio`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Chinese Culture Studio <noreply@culture-of-china.com>",
        to: [to],
        subject: "Your reading is waiting — continue where you left off",
        text,
        html,
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      console.error("[email] Recovery email API error:", await res.text());
      return false;
    }
    console.log(`[email] Recovery email sent to ${to}`);
    return true;
  } catch (err) {
    console.error("[email] Recovery email error:", err instanceof Error ? err.message : String(err));
    return false;
  }
}
