"use client";
import { useState } from "react";
import { Link } from "@/navigation";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import type { UpgradePageCopy } from "@/lib/speaker-i18n";

export default function UpgradeClient({ t }: { t: UpgradePageCopy }) {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!token.trim()) { setState("error"); setErr(t.errNoToken); return; }
    setState("loading");
    try {
      const r = await fetch("/api/tenant-upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.trim(), email: email.trim() }),
      });
      const j = await r.json();
      if (j.url) { window.location.href = j.url; return; }
      setState("error"); setErr(j.error || t.errGeneric);
    } catch { setState("error"); setErr(t.errNetwork); }
  }

  return (
    <div className="max-w-md mx-auto px-3 py-10">
      <AnalyticsTracker />
      <h1 className="text-xl sm:text-2xl font-bold text-center mb-2" style={{ color: "var(--text-primary)" }}>{t.title}</h1>
      <p className="text-sm text-center mb-6" style={{ color: "var(--text-muted)" }}>{t.subtitle}</p>
      <form onSubmit={submit} className="card-classic p-5 space-y-4">
        <div>
          <label className="block text-xs font-medium t-body mb-1">{t.tokenLabel}</label>
          <input value={token} onChange={e => setToken(e.target.value)} placeholder={t.tokenPlaceholder} className="w-full input-dark rounded-lg px-3 py-2 text-sm" style={{ minHeight: "2.5rem" }} />
        </div>
        <div>
          <label className="block text-xs font-medium t-body mb-1">{t.emailLabel}</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={t.emailPlaceholder} className="w-full input-dark rounded-lg px-3 py-2 text-sm" style={{ minHeight: "2.5rem" }} />
        </div>
        {state === "error" && <p className="text-xs" style={{ color: "var(--vermilion)" }}>{err}</p>}
        <button type="submit" disabled={state === "loading"} className="w-full btn-primary py-3 rounded-xl text-sm font-semibold">
          {state === "loading" ? t.loading : t.payBtn}
        </button>
        <p className="text-[10px] text-center" style={{ color: "var(--text-dim)" }}>{t.footerNote}</p>
      </form>
      <p className="text-center text-sm mt-6"><Link href="/speaker" className="underline t-gold">{t.back}</Link></p>
    </div>
  );
}
