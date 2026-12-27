import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { performDivination } from "@/lib/divination";
import { generateNames } from "@/lib/naming";
import { headers } from "next/headers";
import PaywallOverlay from "@/components/PaywallOverlay";
import AnalyticsTracker from "@/components/AnalyticsTracker";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Unlock Your Full Reading — Chinese Culture Studio", robots: "noindex" };

// 快速付费页: 点开即自动生成解读+建单, 直接摆付费墙, 付完跳 /success 显示内容
// 支持: divination(自动起卦) / naming?gender=&date=&hour=(自动起名) / naming?purchase_id=(机器人已建单)
export default async function QuickPayPage({ params, searchParams }: {
  params: Promise<{ type: string; locale: string }>;
  searchParams: Promise<{ gender?: string; date?: string; hour?: string; purchase_id?: string }>;
}) {
  const { type } = await params;
  const sp = await searchParams;

  if (type !== "divination" && type !== "naming") redirect("/divination");

  const hs = await headers();
  const ip = hs.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const ua = hs.get("user-agent") || "";
  const hashBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + ua));
  const fingerprint = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");

  // 机器人建好的单 → 直接复用
  if (sp.purchase_id) {
    const existing = await prisma.purchase.findUnique({ where: { id: sp.purchase_id } });
    if (existing && existing.type === type && !existing.paid) {
      return (
        <div className="max-w-2xl mx-auto px-3 sm:px-4 py-8">
          <AnalyticsTracker />
          <h1 className="text-xl sm:text-2xl font-bold text-center mb-2" style={{ color: "var(--text-primary)" }}>
            {type === "naming" ? "Your Names Are Ready" : "Your Hexagram Is Ready"}
          </h1>
          <p className="text-xs text-center mb-6" style={{ color: "var(--text-muted)" }}>
            Unlock the full reading — pay once, see it instantly.
          </p>
          <PaywallOverlay
            purchaseId={existing.id}
            featureKey1={type === "naming" ? "unlockNaming1" : "unlockDivination1"}
            featureKey2={type === "naming" ? "unlockNaming2" : "unlockDivination2"}
          />
        </div>
      );
    }
    redirect("/divination");
  }

  let result: unknown;
  const purchaseType = type;
  if (type === "divination") {
    result = performDivination({ method: "random" as never });
  } else {
    const d = (sp.date || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!d || !sp.gender) redirect("/naming");
    result = await generateNames({
      gender: sp.gender === "female" ? "female" : "male",
      birthYear: +d[1], birthMonth: +d[2], birthDay: +d[3],
      birthHour: Math.min(23, Math.max(0, +(sp.hour || 8))),
    }, true);
  }

  const purchase = await prisma.purchase.create({
    data: {
      checkoutId: crypto.randomUUID(),
      type: purchaseType,
      input: JSON.stringify(type === "divination" ? { method: "random" } : { gender: sp.gender, date: sp.date, hour: +(sp.hour || 8) }),
      status: "completed",
      paid: false,
      fingerprint,
      result: JSON.stringify(result),
    },
  });

  const teaser = type === "divination"
    ? (result as { mainHexagram: { nameZh: string; nameEn: string; judgmentEn: string } }).mainHexagram
    : null;
  const namesTeaser = type === "naming"
    ? (result as { options?: { characters: string; pinyin: string }[] }).options?.slice(0, 3) ?? []
    : [];

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-8">
      <AnalyticsTracker />
      {teaser && (
        <>
          <h1 className="text-xl sm:text-2xl font-bold text-center mb-2" style={{ color: "var(--text-primary)" }}>
            {teaser.nameZh} {teaser.nameEn}
          </h1>
          <p className="text-xs text-center mb-6" style={{ color: "var(--text-muted)" }}>{teaser.judgmentEn.slice(0, 90)}</p>
        </>
      )}
      {namesTeaser.length > 0 && (
        <>
          <h1 className="text-xl sm:text-2xl font-bold text-center mb-2" style={{ color: "var(--text-primary)" }}>Your Names Are Ready</h1>
          <div className="text-center mb-6">
            {namesTeaser.map((n, i) => (
              <p key={i} className="text-sm mb-1" style={{ color: "var(--text-body)" }}>
                {i + 1}. {n.characters} <span className="t-muted">{n.pinyin}</span>
              </p>
            ))}
          </div>
        </>
      )}
      <PaywallOverlay
        purchaseId={purchase.id}
        featureKey1={type === "naming" ? "unlockNaming1" : "unlockDivination1"}
        featureKey2={type === "naming" ? "unlockNaming2" : "unlockDivination2"}
      />
    </div>
  );
}
