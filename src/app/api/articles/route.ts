import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

let cached: { rows: { slug: string; title: string; type: string }[]; ts: number } | null = null;
const TTL = 600_000; // 10 min

export async function GET() {
  try {
    if (cached && Date.now() - cached.ts < TTL) {
      return NextResponse.json(cached.rows, { headers: { "Cache-Control": "public, max-age=600, s-maxage=600" } });
    }
    const rows = await prisma.$queryRawUnsafe<{ slug: string; title: string; type: string }[]>(
      `SELECT slug, title, type FROM "ProgrammaticArticle" WHERE status='published' ORDER BY "createdAt" DESC LIMIT 4`
    );
    cached = { rows, ts: Date.now() };
    return NextResponse.json(rows, { headers: { "Cache-Control": "public, max-age=600, s-maxage=600" } });
  } catch {
    return NextResponse.json(cached?.rows ?? [], { headers: { "Cache-Control": "public, max-age=30" } });
  }
}
