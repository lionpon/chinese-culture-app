import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// 构建期静态探测会真实执行本路由（10/28 教训），DB 抖动即 build 超时 → 强制动态
export const dynamic = "force-dynamic";

let cached: { countries: number; readings: number; visitors: number; ts: number } | null = null;
const TTL = 300_000; // 5 min

export async function GET() {
  try {
    if (cached && Date.now() - cached.ts < TTL) {
      return NextResponse.json(
        { countries: cached.countries, readings: cached.readings, visitors: cached.visitors },
        { headers: { "Cache-Control": "public, max-age=300, s-maxage=300" } }
      );
    }

    const [countryRows, readings, visitors] = await Promise.all([
      prisma.visit.findMany({ distinct: ["country"], select: { country: true } }),
      prisma.purchase.count({ where: { status: "completed" } }),
      prisma.visit.count({ where: { isDatacenter: false } }),
    ]);

    const countries = countryRows.filter((r) => r.country !== "Unknown" && r.country !== "").length;

    cached = { countries, readings, visitors, ts: Date.now() };

    return NextResponse.json(
      { countries, readings, visitors },
      { headers: { "Cache-Control": "public, max-age=300, s-maxage=300" } }
    );
  } catch {
    return NextResponse.json(
      { countries: cached?.countries ?? 0, readings: cached?.readings ?? 0, visitors: cached?.visitors ?? 0 },
      { headers: { "Cache-Control": "public, max-age=30" } }
    );
  }
}
