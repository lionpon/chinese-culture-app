import { NextRequest, NextResponse } from "next/server";
import { runAiWebCheck } from "@/lib/plagiarism";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 反抄袭 AI 联网查重(12/31 加强): 每周一 GitHub Actions 分 2 片调用(chunk=0/1,各 5 句),
// 每片 <60s 避免 Render 免费档 100s 请求超时; 每片结果独立邮件,命中即警报。
export async function GET(req: NextRequest) {
  const chunk = Math.max(0, parseInt(req.nextUrl.searchParams.get("chunk") || "0", 10) || 0);
  const CHUNK_SIZE = 5;
  const offset = chunk * CHUNK_SIZE;
  const ai = await runAiWebCheck(CHUNK_SIZE, offset);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return NextResponse.json({ skipped: "RESEND_API_KEY missing" });

  if ("hits" in ai) {
    const hits = ai.hits;
    const hitLines = hits.slice(0, 10).map(h => `- ${h.slug}\n  疑似搬运: ${h.url}\n  "${h.snippet}"`).join("\n");
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        from: "Chinese Culture Studio <noreply@culture-of-china.com>",
        to: ["contact@culture-of-china.com"],
        subject: hits.length > 0
          ? `[反抄袭警报] AI 联网查重(${chunk + 1}/2)发现 ${hits.length} 条疑似匹配`
          : `[反抄袭周检] AI 联网查重(${chunk + 1}/2)完成,无匹配`,
        text: `AI 联网查重第 ${chunk + 1}/2 片(第 ${offset + 1}-${offset + ai.checked} 句,成本约 $0.05):\n\n${hits.length > 0 ? hitLines : "✅ 未发现非本站全句匹配。"}\n\n处置流程见 PIRACY_LEDGER.md:存证→DMCA 主机商→搜索引擎移除→Lumen 备案。`,
      }),
    });
    return NextResponse.json({ chunk, checked: ai.checked, hitCount: hits.length, emailSent: true });
  }
  return NextResponse.json({ chunk, skipped: ai.skipped });
}
