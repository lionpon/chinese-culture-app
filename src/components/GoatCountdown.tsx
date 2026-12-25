"use client";
import { useEffect, useState } from "react";

// 春节倒计时 — 目标 2027-02-06 00:00 (北京时间 = UTC+8)
export default function GoatCountdown({ labels }: { labels: { days: string; hours: string; minutes: string; seconds: string } }) {
  const [left, setLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);
  useEffect(() => {
    const target = new Date("2027-02-06T00:00:00+08:00").getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) { setLeft({ d: 0, h: 0, m: 0, s: 0 }); return; }
      setLeft({ d: Math.floor(diff / 86400000), h: Math.floor(diff / 3600000) % 24, m: Math.floor(diff / 60000) % 60, s: Math.floor(diff / 1000) % 60 });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  if (!left) return <div className="h-6" />;
  const cells = [["d", labels.days], ["h", labels.hours], ["m", labels.minutes], ["s", labels.seconds]] as const;
  return (
    <div className="flex gap-2 justify-center my-3">
      {cells.map(([k, label]) => (
        <div key={k} className="min-w-[3.5rem] rounded-lg border px-2 py-2 text-center" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
          <div className="text-xl font-bold" style={{ color: "var(--gold)" }}>{String(left[k]).padStart(2, "0")}</div>
          <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>{label}</div>
        </div>
      ))}
    </div>
  );
}
