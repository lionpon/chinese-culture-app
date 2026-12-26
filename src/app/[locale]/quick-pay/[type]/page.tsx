import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { performDivination } from "@/lib/divination";
import { headers } from "next/headers";
import PaywallOverlay from "@/components/PaywallOverlay";
import AnalyticsTracker from "@/components/AnalyticsTracker";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Unlock Your Full Reading — Chinese Culture Studio", robots: "noindex" };

// 快速付费页: 点开即自动生成解读+建单, 直接摆付费墙, 付完跳 /success 显示内容
export default async function QuickPayPage({ params }: { params: Promise<{ type: string; locale: string }> }) {
  const { type } = await params;
  if (type !== "divination") redirect("/divination");

  const hs = await headers();
  const ip = hs.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const ua = hs.get("user-agent") || "";
  const hashBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + ua));
  const fingerprint = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");

  // 免费解读(全额结果先落库, 付费只是解锁展示)
  const result = performDivination({ method: "random" as never });
  const purchase = await prisma.purchase.create({
    data: {
      checkoutId: crypto.randomUUID(),
      type: "divination",
      input: JSON.stringify({ method: "random" }),
      status: "completed",
      paid: false,
      fingerprint,
      result: JSON.stringify(result),
    },
  });

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-8">
      <AnalyticsTracker />
      <h1 className="text-xl sm:text-2xl font-bold text-center mb-2" style={{ color: "var(--text-primary)" }}>
        {result.mainHexagram.nameZh} {result.mainHexagram.nameEn}
      </h1>
      <p className="text-xs text-center mb-6" style={{ color: "var(--text-muted)" }}>
        {result.mainHexagram.judgmentEn.slice(0, 90)}
      </p>
      <PaywallOverlay
        purchaseId={purchase.id}
        featureKey1="unlockDivination1"
        featureKey2="unlockDivination2"
      />
    </div>
  );
}
