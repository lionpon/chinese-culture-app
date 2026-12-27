import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 骨架代码下载(站内直链, 无 GitHub 依赖)
export async function GET() {
  try {
    const file = readFileSync(path.join(process.cwd(), "docs/speaker-kit/skill-webhook.js"), "utf8");
    return new NextResponse(file, {
      headers: {
        "Content-Type": "application/javascript",
        "Content-Disposition": 'attachment; filename="skill-webhook.js"',
      },
    });
  } catch {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
}
