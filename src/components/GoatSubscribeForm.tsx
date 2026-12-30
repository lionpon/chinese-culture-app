"use client";
import { useState } from "react";

// 月运订阅表单 — 生肖页内嵌:email + 固定生肖,POST /api/subscribe (source=goat-2027)
function browserTimezoneOffset(): string {
  const off = -new Date().getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  const abs = Math.abs(off);
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
}

export default function GoatSubscribeForm({ zodiac, ui }: { zodiac: string; ui: { title: string; sub: string; placeholder: string; button: string; success: string; error: string } }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setState("error"); return; }
    setState("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "goat-2027", zodiac, timezone: browserTimezoneOffset() }),
      });
      setState(res.ok ? "done" : "error");
    } catch { setState("error"); }
  };

  return (
    <div className="rounded-xl border p-4 my-6" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
      <p className="text-sm font-semibold mb-1" style={{ color: "var(--gold)" }}>📮 {ui.title}</p>
      <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>{ui.sub}</p>
      {state === "done" ? (
        <p className="text-sm" style={{ color: "var(--gold)" }}>{ui.success}</p>
      ) : (
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={ui.placeholder}
            className="flex-1 rounded-lg border px-3 py-2 text-sm" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-card)", color: "var(--text-primary)", minHeight: "2.5rem" }} />
          <button type="submit" disabled={state === "loading"} className="btn-primary px-4 py-2 rounded-lg text-sm font-medium" style={{ minHeight: "2.5rem" }}>{ui.button}</button>
        </form>
      )}
      {state === "error" && <p className="text-xs mt-2" style={{ color: "var(--vermilion)" }}>{ui.error}</p>}
    </div>
  );
}
