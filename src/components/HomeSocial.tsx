"use client";
import { Link } from "@/navigation";
import { useEffect, useState } from "react";

// 主页社交证明条 + 最新文章区 — 数据来自 /api/stats 与 /api/articles(真实 DB 数字, 服务端缓存)
export function StatsBar({ labels }: { labels: { visitors: string; countries: string; since: string; readings: string } }) {
  const [stats, setStats] = useState<{ visitors?: number; countries?: number; readings?: number } | null>(null);
  useEffect(() => {
    fetch("/api/stats").then(r => r.json()).then(d => setStats(d)).catch(() => setStats(null));
  }, []);
  if (!stats || !stats.visitors) return <div className="h-6" />;
  const v = Math.floor(stats.visitors / 1000);
  const cells = [
    { n: (v * 1000).toLocaleString() + "+", l: labels.visitors },
    { n: String(stats.countries ?? 0), l: labels.countries },
    { n: String(stats.readings ?? 0) + "+", l: labels.readings },
  ];
  return (
    <div className="max-w-lg mx-auto my-6 px-4">
      <div className="grid grid-cols-3 rounded-2xl border py-4" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
        {cells.map((c, i) => (
          <div key={i} className="text-center" style={{ borderRight: i < 2 ? "1px solid var(--border-subtle)" : "none" }}>
            <p className="text-xl sm:text-2xl font-bold" style={{ color: "var(--gold)" }}>{c.n}</p>
            <p className="text-[10px] sm:text-xs mt-1" style={{ color: "var(--text-muted)" }}>{c.l}</p>
          </div>
        ))}
      </div>
      <p className="text-center text-[10px] mt-1" style={{ color: "var(--text-dim)" }}>{labels.since}</p>
    </div>
  );
}

export function LatestArticles({ labels }: { labels: { title: string; hint: string } }) {
  const [rows, setRows] = useState<{ slug: string; title: string }[]>([]);
  useEffect(() => {
    fetch("/api/articles").then(r => r.json()).then(d => setRows(Array.isArray(d) ? d : [])).catch(() => setRows([]));
  }, []);
  if (!rows.length) return null;
  return (
    <section className="max-w-4xl mx-auto mt-10 mb-10 px-4">
      <h2 className="text-lg font-semibold text-center mb-4" style={{ color: "var(--text-primary)" }}>{labels.title}</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {rows.map(a => (
          <Link key={a.slug} href={`/insights/${a.slug}`} className="block rounded-xl border p-4 transition-opacity hover:opacity-80" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
            <p className="text-sm leading-snug" style={{ color: "var(--text-body)" }}>{a.title}</p>
            <p className="text-[10px] mt-1" style={{ color: "var(--gold)" }}>→ insights/{a.slug}</p>
          </Link>
        ))}
      </div>
      <p className="text-center text-[10px] mt-3" style={{ color: "var(--text-dim)" }}>{labels.hint}</p>
    </section>
  );
}
