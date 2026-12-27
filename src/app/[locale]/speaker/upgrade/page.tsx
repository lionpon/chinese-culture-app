"use client";
import { useState } from "react";
import AnalyticsTracker from "@/components/AnalyticsTracker";

export default function SpeakerUpgradePage() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!token.trim()) { setState("error"); setErr("Please paste your API token first."); return; }
    setState("loading");
    try {
      const r = await fetch("/api/tenant-upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.trim(), email: email.trim() }),
      });
      const j = await r.json();
      if (j.url) { window.location.href = j.url; return; }
      setState("error"); setErr(j.error || "Something went wrong");
    } catch { setState("error"); setErr("Network error — try again."); }
  }

  return (
    <div className="max-w-md mx-auto px-3 py-10">
      <AnalyticsTracker />
      <h1 className="text-xl sm:text-2xl font-bold text-center mb-2" style={{ color: "var(--text-primary)" }}>🔓 Commercial Plan</h1>
      <p className="text-sm text-center mb-6" style={{ color: "var(--text-muted)" }}>$9.9 / 30 days · 2,000 calls per day · one-time payment, no subscription · free trial is 10 calls/day for 7 days</p>
      <form onSubmit={submit} className="card-classic p-5 space-y-4">
        <div>
          <label className="block text-xs font-medium t-body mb-1">Your API token</label>
          <input value={token} onChange={e => setToken(e.target.value)} placeholder="paste token here" className="w-full input-dark rounded-lg px-3 py-2 text-sm" style={{ minHeight: "2.5rem" }} />
        </div>
        <div>
          <label className="block text-xs font-medium t-body mb-1">Email (for receipt)</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="w-full input-dark rounded-lg px-3 py-2 text-sm" style={{ minHeight: "2.5rem" }} />
        </div>
        {state === "error" && <p className="text-xs" style={{ color: "var(--vermilion)" }}>{err}</p>}
        <button type="submit" disabled={state === "loading"} className="w-full btn-primary py-3 rounded-xl text-sm font-semibold">
          {state === "loading" ? "Preparing…" : "Pay $9.9 with PayPal"}
        </button>
        <p className="text-[10px] text-center" style={{ color: "var(--text-dim)" }}>Paid via PayPal · plan activates automatically after payment · valid 30 days</p>
      </form>
    </div>
  );
}
