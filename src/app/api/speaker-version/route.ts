import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 音箱骨架 OTA 清单(开源): 客户端薄壳版本 + 服务端能力版本
export async function GET() {
  return NextResponse.json({
    manifestVersion: 1,
    stage: "beta",
    stageNote: "Free trial runs as Beta. Commercial plans are served as stable — check the upgrade page for current stage.",
    skeletonVersion: "1.0.0",
    changelog: [
      "2026-12-26 v1: 9 capabilities, multi-language replies, trial & commercial plans",
      "2026-12-27 v1.1: trial limit 20 calls total, upgrade link on quota",
      "2026-12-27 v1.2: friendly voice messages on expiry/limit (5 languages: zh/en/ru/ja/uk)",
    ],
    note: "Capability logic runs server-side — most upgrades need no client update. Update the skeleton only when listed here.",
    repo: "https://github.com/lionpon/chinese-culture-app (docs/speaker-kit)",
  });
}
