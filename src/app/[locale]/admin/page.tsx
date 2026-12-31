"use client";

import { useEffect, useState } from "react";

interface ReportData {
  date: string;
  visits: number;
  uniqueCountries: number;
  revenue: number;
  datacenterVisits: number;
  realVisits?: number;
  countries: Record<string, number>;
  pages: Record<string, number>;
  byType: Record<string, { count: number; revenue: number }>;
  freeTrials: number;
  freeTrialsByType: Record<string, number>;
  subscribers: number;
  subscribersBySource: Record<string, number>;
}

// 智能分页窗口: 首页/末页 + 当前页±1 + 省略号,任何总页数都一行放得下(9 个元素以内)
function pageWindow(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | "…")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) out.push("…");
  for (let p = start; p <= end; p++) out.push(p);
  if (end < total - 1) out.push("…");
  out.push(total);
  return out;
}

const COUNTRY_NAMES: Record<string, string> = {
  US: "United States", GB: "United Kingdom", CA: "Canada", AU: "Australia",
  DE: "Germany", FR: "France", JP: "Japan", KR: "South Korea", CN: "China",
  TW: "Taiwan", HK: "Hong Kong", SG: "Singapore", MY: "Malaysia",
  IN: "India", BR: "Brazil", NL: "Netherlands", IT: "Italy", ES: "Spain",
  NZ: "New Zealand", SE: "Sweden", CH: "Switzerland", Unknown: "Unknown",
};

function flag(country: string): string {
  const flags: Record<string, string> = {
    US: "🇺🇸", GB: "🇬🇧", CA: "🇨🇦", AU: "🇦🇺", DE: "🇩🇪", FR: "🇫🇷",
    JP: "🇯🇵", KR: "🇰🇷", CN: "🇨🇳", TW: "🇹🇼", HK: "🇭🇰", SG: "🇸🇬",
    MY: "🇲🇾", IN: "🇮🇳", BR: "🇧🇷", NL: "🇳🇱", IT: "🇮🇹", ES: "🇪🇸",
    NZ: "🇳🇿", SE: "🇸🇪", CH: "🇨🇭",
  };
  return flags[country] || "🌐";
}

const MODULE_NAMES: Record<string, string> = {
  naming: "取名", calendar: "择日", divination: "占卜",
};
const MODULE_COLORS: Record<string, string> = {
  naming: "#a855f7", calendar: "#3b82f6", divination: "#f59e0b",
};
const ALL_MODULES = ["naming", "calendar", "divination"];
const FREE_MODULES = ["naming", "calendar", "divination"];

function DailySocialPosts({ token }: { token: string }) {
  const [posts, setPosts] = useState<{
    date: string;
    posts: {
      en: Record<string, string | { title: string; description: string }>;
      ru: Record<string, string | { title: string; description: string }>;
      ja: Record<string, string | { title: string; description: string }>;
      ko: Record<string, string | { title: string; description: string }>;
    };
  } | null>(null);
  const [copied, setCopied] = useState("");
  const [posting, setPosting] = useState("");
  const [postResult, setPostResult] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/daily-social")
      .then((r) => r.json())
      .then(setPosts)
      .catch(() => {});
  }, []);

  async function copy(text: string, label: string) {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  }

  async function postNow(platform: string, lang: string) {
    const label = `${platform}-${lang}`;
    setPosting(label);
    setPostResult((p) => ({ ...p, [label]: "" }));
    try {
      const r = await fetch(`/api/${platform}-post?token=${encodeURIComponent(token)}&lang=${lang}`);
      const data = await r.json().catch(() => ({}));
      setPostResult((p) => ({
        ...p,
        [label]: r.ok && data.ok ? `✓ posted (${data.tweetId || data.pinId || data.postId || "ok"})` : `✗ ${data.reason || data.error || `HTTP ${r.status}`}`,
      }));
    } catch (e) {
      setPostResult((p) => ({ ...p, [label]: `✗ ${String(e)}` }));
    }
    setPosting("");
  }

  if (!posts) return null;

  const platforms = [
    { key: "twitter", label: "X / Twitter", icon: "𝕏", action: "Post" },
    { key: "telegram", label: "Telegram", icon: "📣", action: "Send" },
    { key: "reddit", label: "Reddit", icon: "💬", action: "Post" },
    { key: "pinterest", label: "Pinterest", icon: "📌", action: "Pin" },
  ];

  return (
    <div className="card-classic p-4 sm:p-6 mb-6 sm:mb-8">
      <h2 className="text-sm font-semibold t-body mb-4">
        📋 Daily Social Posts — {posts.date}
      </h2>
      {!token && (
        <p className="text-xs text-amber-600 mb-3">Enter the admin token at the top to enable direct posting.</p>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {(["en", "ru", "ja", "ko"] as const).map((lang) => (
          <div key={lang}>
            <h3 className="text-xs font-semibold t-muted uppercase mb-3">
              {lang === "en" ? "🇬🇧 English" : lang === "ru" ? "🇷🇺 Русский" : lang === "ja" ? "🇯🇵 日本語" : "🇰🇷 한국어"}
            </h3>
            <div className="space-y-3">
              {platforms.map(({ key, label, icon, action }) => {
                const content = posts.posts[lang][key];
                const text = typeof content === "string" ? content : `${content.title}\n\n${content.description}`;
                const labelKey = `${key}-${lang}`;
                return (
                  <div key={key} className="bg-chip rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1.5 gap-2 flex-wrap">
                      <span className="text-xs font-medium t-body">{icon} {label}</span>
                      <span className="flex items-center gap-2">
                        {postResult[labelKey] && (
                          <span className={`text-xs ${postResult[labelKey].startsWith("✓") ? "text-emerald-600" : "t-danger"}`}>
                            {postResult[labelKey]}
                          </span>
                        )}
                        <button
                          onClick={() => copy(text, labelKey)}
                          className="text-xs px-2 py-0.5 rounded bg-chip hover:bg-chip-strong t-body transition-colors"
                        >
                          {copied === labelKey ? "Copied!" : "Copy"}
                        </button>
                        <button
                          onClick={() => postNow(key, lang)}
                          disabled={!token || posting === labelKey}
                          className="text-xs px-2 py-0.5 rounded bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white transition-colors"
                        >
                          {posting === labelKey ? "…" : action}
                        </button>
                      </span>
                    </div>
                    <pre className="text-xs t-body whitespace-pre-wrap leading-relaxed font-sans">
                      {text}
                    </pre>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [botStats, setBotStats] = useState<{ opens: number; messages: number; todayOpens: number; todayMessages: number; crawler?: { sweeper: number; aiBot: number; blocked: number; sweeper24: number; blocked24: number } } | null>(null);
  const [subsPage, setSubsPage] = useState(1);
  const [pagesPage, setPagesPage] = useState(1);
  const [botPage, setBotPage] = useState(1);
  const [subsList, setSubsList] = useState<{ email: string; source: string; zodiac: string | null; tenant: string; active: boolean; createdAt: string }[]>([]);
  const [botSessions, setBotSessions] = useState<{ sessionid: string; count: number; country: string; referrer: string; page: string; lang: string; lastat: string; firstmsg: string; messages: { role: string; text: string; at: string }[] }[]>([]);
  const [reports, setReports] = useState<ReportData[]>([]);
  const [today, setToday] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState("");
  const [authError, setAuthError] = useState(false);
  const [locale, setLocale] = useState("all");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token") || "";
    setToken(t);
    if (t) { fetchBot(t); fetchData(t, "all"); }
    else { setLoading(false); setAuthError(true); }
  }, []);

  async function fetchBot(tok?: string) {
    const h = { "x-admin-token": tok ?? token };
    try {
      const r = await fetch("/api/admin/bot-stats", { headers: h });
      const j = await r.json();
      setBotStats(j);
    } catch { /* noop */ }
    try {
      const r3 = await fetch("/api/admin/subscribers", { headers: h });
      const j3 = await r3.json();
      if (Array.isArray(j3.subscribers)) setSubsList(j3.subscribers);
    } catch { /* noop */ }
    try {
      const r2 = await fetch("/api/admin/bot-chats", { headers: h });
      const j2 = await r2.json();
      if (Array.isArray(j2.sessions)) setBotSessions(j2.sessions);
    } catch { /* noop */ }
  }

  async function fetchData(t: string, loc: string) {
    setLoading(true);
    setAuthError(false);
    try {
      const localeParam = loc !== "all" ? `&locale=${loc}` : "";
      const todayStr = new Date().toISOString().slice(0, 10);
      const [todayRes, reportsRes] = await Promise.all([
        fetch(`/api/report?date=${todayStr}${localeParam}`, { headers: { "x-admin-token": t } }),
        fetch(`/api/report?days=7${localeParam}`, { headers: { "x-admin-token": t } }),
      ]);
      if (todayRes.status === 401 || reportsRes.status === 401) {
        setAuthError(true);
        setLoading(false);
        return;
      }
      if (todayRes.ok) setToday(await todayRes.json());
      if (reportsRes.ok) setReports(await reportsRes.json());
    } catch {}
    setLoading(false);
  }

  const maxVisits = Math.max(1, ...reports.map((r) => r.visits));
  const maxFreeByModule = Math.max(1, ...reports.flatMap((r) => Object.values(r.freeTrialsByType || {})));
  const totalVisits = reports.reduce((s, r) => s + r.visits, 0);
  const totalRevenue = reports.reduce((s, r) => s + r.revenue, 0);
  const totalFreeTrials7d = reports.reduce((s, r) => s + (r.freeTrials || 0), 0);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold" style={{ color: "var(--accent)" }}>Chinese Culture Studio — Admin</h1>
          <p className="t-muted text-sm">Analytics & Daily Report — auto-generates on visit</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="password"
            placeholder="Admin token"
            value={token}
            onChange={(e) => { setToken(e.target.value); setAuthError(false); }}
            onKeyDown={(e) => e.key === "Enter" && fetchData(token, locale)}
            className="px-3 py-1.5 text-sm border border-chip rounded-lg w-48"
          />
          <button onClick={() => fetchData(token, locale)} className="px-4 py-2 rounded-lg text-sm btn-primary">
            Refresh
          </button>
        </div>
      </div>

      {/* Locale filter */}
      <div className="flex gap-2 mb-6">
        {[
          ["all", "All"],
          ["en", "EN"],
          ["ru", "RU"],
          ["ja", "JA"],
          ["ko", "KO"],
        ].map(([val, label]) => (
          <button
            key={val}
            onClick={() => { setLocale(val); fetchData(token, val); }}
            className={`px-3 py-1 text-sm rounded-lg transition-colors ${
              locale === val
                ? "bg-amber-500 text-white"
                : "bg-chip t-body hover:bg-chip-strong"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {authError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          Invalid or missing admin token. Enter the correct token above to access the dashboard.
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div className="card-classic p-3 sm:p-5 text-center">
          <p className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--accent)" }}>{today?.visits ?? "-"}</p>
          <p className="text-[10px] sm:text-xs t-muted mt-1">Visits Today</p>
        </div>
        <div className="card-classic p-3 sm:p-5 text-center">
          <p className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--jade)" }}>{today?.realVisits ?? "-"}</p>
          <p className="text-[10px] sm:text-xs t-muted mt-1">真人浏览 Real Visitors</p>
        </div>
        <div className="card-classic p-3 sm:p-5 text-center">
          <p className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--gold)" }}>{today?.uniqueCountries ?? "-"}</p>
          <p className="text-[10px] sm:text-xs t-muted mt-1">Countries Today</p>
        </div>
        <div className="card-classic p-3 sm:p-5 text-center">
          <p className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--jade)" }}>${today?.revenue ?? "0"}</p>
          <p className="text-[10px] sm:text-xs t-muted mt-1">Revenue Today</p>
        </div>
        <div className="card-classic p-3 sm:p-5 text-center">
          <p className="text-2xl sm:text-3xl font-bold t-gold">{today?.freeTrials ?? "-"}</p>
          <p className="text-[10px] sm:text-xs t-muted mt-1">Free Trials Today</p>
        </div>
        <div className="card-classic p-3 sm:p-5 text-center">
          <p className="text-2xl sm:text-3xl font-bold text-indigo-600">{today?.subscribers ?? "-"}</p>
          <p className="text-[10px] sm:text-xs t-muted mt-1">Subscribers Today</p>
        </div>
        <div className="card-classic p-3 sm:p-5 text-center">
          <p className="text-2xl sm:text-3xl font-bold t-body">{loading ? "..." : totalVisits}</p>
          <p className="text-[10px] sm:text-xs t-muted mt-1">7-Day Visits</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {/* 7-Day Trend */}
        <div className="card-classic p-4 sm:p-6">
          <h2 className="text-sm font-semibold t-body mb-4">7-Day Trend</h2>
          <div className="flex items-end gap-1 sm:gap-2 h-32 sm:h-40">
            {reports.map((r) => (
              <div key={r.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-xs t-body">{r.visits}</span>
                <div
                  className="w-full rounded-t transition-all"
                  style={{ height: `${Math.max(4, (r.visits / maxVisits) * 100)}%`, backgroundColor: "var(--accent)", opacity: r.date === new Date().toISOString().slice(0, 10) ? 1 : 0.5 }}
                />
                <span className="text-[10px] t-muted">{r.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Country Distribution */}
        <div className="card-classic p-4 sm:p-6">
          <h2 className="text-sm font-semibold t-body mb-4">Country Distribution (7-Day)</h2>
          <div className="space-y-2 max-h-48 sm:max-h-60 overflow-y-auto">
            {today?.countries &&
              Object.entries(today.countries)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 10)
                .map(([c, n]) => (
                  <div key={c} className="flex items-center justify-between text-xs">
                    <span>{flag(c)} {COUNTRY_NAMES[c] || c}</span>
                    <span className="t-muted">{n}</span>
                  </div>
                ))}
            {(!today?.countries || Object.keys(today.countries).length === 0) && (
              <p className="text-xs t-muted">No data yet. Generate today&apos;s report.</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {/* Page Visits */}
        <div className="card-classic p-4 sm:p-6">
          <h2 className="text-sm font-semibold t-body mb-4">Page Visits Today</h2>
          <div className="space-y-2 scroll-frame pr-1">
            {today?.pages &&
              Object.entries(today.pages)
                .sort(([, a], [, b]) => b - a)
                .slice((pagesPage - 1) * 10, pagesPage * 10)
                .map(([p, n]) => (
                  <div key={p} className="flex items-center justify-between text-xs">
                    <span className="t-body">{p === "/" ? "Home" : p.slice(1).charAt(0).toUpperCase() + p.slice(2)}</span>
                    <span style={{ color: "var(--accent)" }}>{n}</span>
                  </div>
                ))}
            {(!today?.pages || Object.keys(today.pages).length === 0) && (
              <p className="text-xs t-muted">No data yet.</p>
            )}
          </div>
          {today?.pages && Object.keys(today.pages).length > 10 && (() => {
            const total = Math.ceil(Object.keys(today.pages).length / 10);
            return (
            <div className="flex flex-wrap justify-center items-center gap-1 mt-3">
              <button onClick={() => setPagesPage(p => Math.max(1, p - 1))} disabled={pagesPage <= 1} className="px-2 py-1 rounded-lg text-[11px]" style={{ minWidth: "1.6rem", minHeight: "2rem", backgroundColor: "var(--bg-surface-hover)", color: "var(--text-muted)", opacity: pagesPage <= 1 ? 0.4 : 1 }}>‹</button>
              {pageWindow(pagesPage, total).map((p2, i) => p2 === "…" ? <span key={"e" + i} className="px-1 text-[11px] t-muted">…</span> : (
                <button key={p2} onClick={() => setPagesPage(p2)} className="px-2 py-1 rounded-lg text-[11px]" style={{ minWidth: "1.6rem", minHeight: "2rem", backgroundColor: pagesPage === p2 ? "var(--gold)" : "var(--bg-surface-hover)", color: pagesPage === p2 ? "var(--bg-deep)" : "var(--text-muted)" }}>{p2}</button>
              ))}
              <button onClick={() => setPagesPage(p => Math.min(total, p + 1))} disabled={pagesPage >= total} className="px-2 py-1 rounded-lg text-[11px]" style={{ minWidth: "1.6rem", minHeight: "2rem", backgroundColor: "var(--bg-surface-hover)", color: "var(--text-muted)", opacity: pagesPage >= total ? 0.4 : 1 }}>›</button>
            </div>
            );
          })()}
        </div>

        {/* Revenue by Type */}
        <div className="card-classic p-4 sm:p-6">
          <h2 className="text-sm font-semibold t-body mb-4">Revenue by Service</h2>
          <div className="space-y-3 scroll-frame pr-1">
            {today?.byType &&
              Object.entries(today.byType).map(([type, data]) => (
                <div key={type}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="t-body capitalize">{type}</span>
                    <span className="t-muted">{data.count} payments · ${data.revenue}</span>
                  </div>
                  <div className="w-full h-1.5 bg-chip rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${totalRevenue > 0 ? (data.revenue / Math.max(1, totalRevenue)) * 100 : 0}%`, backgroundColor: "var(--accent)" }}
                    />
                  </div>
                </div>
              ))}
            {(!today?.byType || Object.keys(today.byType).length === 0) && (
              <p className="text-xs t-muted">No purchases today.</p>
            )}
          </div>
        </div>
      </div>

        {/* Bot Stats (12/26 P0) */}
        <div className="card-classic p-4 sm:p-6 mb-6">
          <h2 className="text-sm font-semibold t-body mb-4">智能助手 Bot</h2>
          {botStats ? (
            <div className="grid grid-cols-2 gap-4 text-center">
              <div><p className="text-2xl font-bold" style={{ color: "var(--gold)" }}>{botStats.todayOpens}</p><p className="text-xs t-muted">今日打开</p><p className="text-xs t-dim">累计 {botStats.opens}</p></div>
              <div><p className="text-2xl font-bold" style={{ color: "var(--gold)" }}>{botStats.todayMessages}</p><p className="text-xs t-muted">今日消息</p><p className="text-xs t-dim">累计 {botStats.messages}</p></div>
            </div>
          ) : <p className="text-xs t-muted">加载中…</p>}
          {botStats?.crawler && (
            <div className="mt-4 pt-3" style={{ borderTop: "1px solid var(--border-subtle)" }}>
              <p className="text-xs font-semibold t-body mb-2">🛡️ 反爬拦截</p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div><p className="font-bold" style={{ color: "var(--vermilion)" }}>{botStats.crawler.blocked24}</p><p className="t-muted">今日拦截</p><p className="t-dim">累计 {botStats.crawler.blocked}</p></div>
                <div><p className="font-bold" style={{ color: "var(--gold)" }}>{botStats.crawler.sweeper24}</p><p className="t-muted">今日清扫</p><p className="t-dim">累计 {botStats.crawler.sweeper}</p></div>
                <div><p className="font-bold" style={{ color: "var(--gold)" }}>{botStats.crawler.aiBot}</p><p className="t-muted">AI 引用</p><p className="t-dim">累计</p></div>
              </div>
            </div>
          )}
        </div>

        {/* Bot 会话审计 (12/26) */}
        <div className="card-classic p-4 sm:p-6 mb-6">
          <h2 className="text-sm font-semibold t-body mb-4">机器人会话审计(近30天, 最新20条)</h2>
          {botSessions.length === 0 ? <p className="text-xs t-muted">暂无会话</p> : (
            <div className="space-y-3 scroll-frame pr-1">
              {botSessions.slice((botPage - 1) * 8, botPage * 8).map(s => (
                <details key={s.sessionid} className="text-xs">
                  <summary className="cursor-pointer t-body py-1">
                    <span className="t-gold">{s.count} 条</span> · {s.country || "?"} · {s.referrer || "直连"} · {s.page} · {s.lang || "?"} · {new Date(s.lastat).toLocaleString("zh-CN")} · {s.firstmsg ? s.firstmsg.slice(0, 40) : ""}
                  </summary>
                  <div className="mt-1 space-y-1 pl-3" style={{ borderLeft: "1px solid var(--border-subtle)" }}>
                    {s.messages.map((m, i) => (
                      <p key={i} className={m.role === "user" ? "t-gold" : "t-muted"}>{m.role === "user" ? "访客: " : "Bot: "}{m.text.slice(0, 160)}</p>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          )}
          {botSessions.length > 8 && (() => {
            const total = Math.ceil(botSessions.length / 8);
            return (
            <div className="flex flex-wrap justify-center items-center gap-1 mt-3">
              <button onClick={() => setBotPage(p => Math.max(1, p - 1))} disabled={botPage <= 1} className="px-2 py-1 rounded-lg text-[11px]" style={{ minWidth: "1.6rem", minHeight: "2rem", backgroundColor: "var(--bg-surface-hover)", color: "var(--text-muted)", opacity: botPage <= 1 ? 0.4 : 1 }}>‹</button>
              {pageWindow(botPage, total).map((p2, i) => p2 === "…" ? <span key={"e" + i} className="px-1 text-[11px] t-muted">…</span> : (
                <button key={p2} onClick={() => setBotPage(p2)} className="px-2 py-1 rounded-lg text-[11px]" style={{ minWidth: "1.6rem", minHeight: "2rem", backgroundColor: botPage === p2 ? "var(--gold)" : "var(--bg-surface-hover)", color: botPage === p2 ? "var(--bg-deep)" : "var(--text-muted)" }}>{p2}</button>
              ))}
              <button onClick={() => setBotPage(p => Math.min(total, p + 1))} disabled={botPage >= total} className="px-2 py-1 rounded-lg text-[11px]" style={{ minWidth: "1.6rem", minHeight: "2rem", backgroundColor: "var(--bg-surface-hover)", color: "var(--text-muted)", opacity: botPage >= total ? 0.4 : 1 }}>›</button>
            </div>
            );
          })()}
        </div>

      {/* Free Trials Detail Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {/* Free Trials by Module Today */}
        <div className="card-classic p-4 sm:p-6">
          <h2 className="text-sm font-semibold t-body mb-4">今日免费试用分布</h2>
          {today?.freeTrialsByType && Object.keys(today.freeTrialsByType).length > 0 ? (
            <div className="space-y-3">
              {FREE_MODULES.filter((m) => (today.freeTrialsByType[m] || 0) > 0).map((type) => (
                <div key={type}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="t-body font-medium">{MODULE_NAMES[type]}</span>
                    <span className="font-medium" style={{ color: MODULE_COLORS[type] }}>
                      {today.freeTrialsByType[type]} 次
                    </span>
                  </div>
                  <div className="w-full h-2 bg-chip rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${today.freeTrials > 0 ? ((today.freeTrialsByType[type] || 0) / today.freeTrials) * 100 : 0}%`,
                        backgroundColor: MODULE_COLORS[type],
                      }}
                    />
                  </div>
                </div>
              ))}
              <div className="border-t border-stone-100 pt-2 mt-2 flex justify-between text-xs">
                <span className="t-muted">合计</span>
                <span className="t-gold font-bold">{today.freeTrials} 次</span>
              </div>
            </div>
          ) : (
            <p className="text-xs t-muted">今日尚无免费试用。</p>
          )}
        </div>

        {/* 7-Day Free Trials by Module Trend */}
        <div className="card-classic p-4 sm:p-6">
          <h2 className="text-sm font-semibold t-body mb-4">7日免费试用趋势（按模块）</h2>
          {reports.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-end gap-1 sm:gap-1.5 h-32 sm:h-40">
                {reports.map((r) => {
                  const dayTotal = (r.freeTrialsByType?.naming || 0) + (r.freeTrialsByType?.calendar || 0) + (r.freeTrialsByType?.divination || 0);
                  return (
                    <div key={r.date} className="flex-1 flex flex-col items-center gap-0.5 h-full justify-end">
                      <span className="text-[10px] t-muted">{dayTotal || ""}</span>
                      <div className="w-full flex flex-col-reverse rounded-t overflow-hidden" style={{ height: `${Math.max(4, (dayTotal / maxFreeByModule) * 100)}%` }}>
                        {FREE_MODULES.map((m) => {
                          const cnt = r.freeTrialsByType?.[m] || 0;
                          if (cnt === 0) return null;
                          const totalForDay = dayTotal || 1;
                          return (
                            <div
                              key={m}
                              className="w-full transition-all"
                              style={{ height: `${(cnt / totalForDay) * 100}%`, backgroundColor: MODULE_COLORS[m] }}
                              title={`${MODULE_NAMES[m]}: ${cnt}`}
                            />
                          );
                        })}
                      </div>
                      <span className="text-[10px] t-muted">{r.date.slice(5)}</span>
                    </div>
                  );
                })}
              </div>
              {/* Legend */}
              <div className="flex justify-center gap-4 text-[10px]">
                {FREE_MODULES.map((m) => (
                  <span key={m} className="flex items-center gap-0.5 t-muted">
                    <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: MODULE_COLORS[m] }} />
                    {MODULE_NAMES[m]}
                  </span>
                ))}
              </div>
              <div className="text-center text-xs t-muted">
                7日合计：{totalFreeTrials7d} 次免费试用
              </div>
            </div>
          ) : (
            <p className="text-xs t-muted">暂无数据。</p>
          )}
        </div>
      </div>

      {/* Subscribers Detail */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="card-classic p-4 sm:p-6">
          <h2 className="text-sm font-semibold t-body mb-4">今日订阅来源分布</h2>
          {today?.subscribersBySource && Object.keys(today.subscribersBySource).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(today.subscribersBySource)
                .sort(([, a], [, b]) => b - a)
                .map(([source, count]) => (
                  <div key={source}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="t-body font-medium capitalize">{source.replace(/-/g, " ")}</span>
                      <span className="font-medium text-indigo-600">{count} 人</span>
                    </div>
                    <div className="w-full h-2 bg-chip rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all bg-indigo-500"
                        style={{ width: `${today.subscribers > 0 ? (count / today.subscribers) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              <div className="border-t border-stone-100 pt-2 mt-2 flex justify-between text-xs">
                <span className="t-muted">合计</span>
                <span className="text-indigo-600 font-bold">{today.subscribers} 人</span>
              </div>
            </div>
          ) : (
            <p className="text-xs t-muted">今日尚无邮件订阅。</p>
          )}
        </div>

        {/* 7-Day Subscribers Trend */}
        <div className="card-classic p-4 sm:p-6">
          <h2 className="text-sm font-semibold t-body mb-4">7日订阅趋势</h2>
          {reports.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-end gap-1 sm:gap-1.5 h-32 sm:h-40">
                {reports.map((r) => {
                  const total = r.subscribers ?? 0;
                  const maxSubs = Math.max(1, ...reports.map((x) => (x.subscribers ?? 0)));
                  return (
                    <div key={r.date} className="flex-1 flex flex-col items-center gap-0.5 h-full justify-end">
                      <span className="text-[10px] t-muted">{total || ""}</span>
                      <div
                        className="w-full rounded-t transition-all bg-indigo-400"
                        style={{ height: `${Math.max(4, (total / maxSubs) * 100)}%`, opacity: total > 0 ? 1 : 0.3 }}
                      />
                      <span className="text-[10px] t-muted">{r.date.slice(5)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="text-center text-xs t-muted">
                7日合计：{reports.reduce((s, r) => s + (r.subscribers ?? 0), 0)} 人订阅
              </div>
            </div>
          ) : (
            <p className="text-xs t-muted">暂无数据。</p>
          )}
        </div>
      </div>

      {/* 7-Day Summary Table */}
      <div className="card-classic p-4 sm:p-6">
        <h2 className="text-sm font-semibold t-body mb-4">7日汇总明细</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs table-fixed">
            <thead>
              <tr className="t-muted border-b border-stone-100">
                <th className="text-left py-2 px-2 font-medium whitespace-nowrap w-[11%]">Date</th>
                <th className="text-right py-2 px-1 font-medium whitespace-nowrap">Visits</th>
                <th className="text-right py-2 px-1 font-medium whitespace-nowrap">真人</th>
                <th className="text-right py-2 px-1 font-medium whitespace-nowrap">Trials</th>
                <th className="text-right py-2 px-1 font-medium whitespace-nowrap">Subs</th>
                <th className="text-right py-2 px-1 font-medium whitespace-nowrap">取名</th>
                <th className="text-right py-2 px-1 font-medium whitespace-nowrap">择日</th>
                <th className="text-right py-2 px-1 font-medium whitespace-nowrap">占卜</th>
                <th className="text-right py-2 px-1 font-medium whitespace-nowrap">Countries</th>
                <th className="text-right py-2 px-2 font-medium whitespace-nowrap">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                  <tr key={r.date} className="border-b border-stone-50 hover:bg-chip/50">
                    <td className="py-2 px-2 t-body whitespace-nowrap">{r.date}</td>
                    <td className="py-2 px-1 text-right whitespace-nowrap" style={{ color: "var(--accent)" }}>{r.visits}</td>
                    <td className="py-2 px-1 text-right whitespace-nowrap" style={{ color: "var(--jade)" }}>{r.realVisits ?? 0}</td>
                    <td className="py-2 px-1 text-right t-gold font-medium whitespace-nowrap">{r.freeTrials ?? 0}</td>
                    <td className="py-2 px-1 text-right text-indigo-600 font-medium whitespace-nowrap">{r.subscribers ?? 0}</td>
                    {ALL_MODULES.map((m) => (
                      <td key={m} className="py-2 px-1 text-right t-muted whitespace-nowrap">
                        {r.freeTrialsByType?.[m] || 0}
                      </td>
                    ))}
                    <td className="py-2 px-1 text-right t-body whitespace-nowrap">{r.uniqueCountries}</td>
                    <td className="py-2 px-2 text-right whitespace-nowrap" style={{ color: "var(--jade)" }}>${r.revenue}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 订阅用户管理 (12/27) */}
      <div className="card-classic p-4 sm:p-6 mb-6">
        <h2 className="text-sm font-semibold t-body mb-3">📮 订阅用户管理（{subsList.length} 人）</h2>
        <div className="overflow-x-auto scroll-frame">
          <table className="w-full text-xs">
            <thead>
              <tr className="t-muted border-b border-stone-100">
                <th className="text-left py-2 px-2 font-medium">Email</th>
                <th className="text-left py-2 px-1 font-medium">来源</th>
                <th className="text-left py-2 px-1 font-medium">生肖</th>
                <th className="text-left py-2 px-1 font-medium">状态</th>
                <th className="text-left py-2 px-1 font-medium">订阅时间</th>
                <th className="text-right py-2 px-2 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {subsList.slice((subsPage - 1) * 10, subsPage * 10).map(u => (
                <tr key={u.email} className="border-b border-stone-50">
                  <td className="py-2 px-2 t-body">{u.email}</td>
                  <td className="py-2 px-1 t-muted">{u.source}</td>
                  <td className="py-2 px-1 t-muted">{u.zodiac || "—"}</td>
                  <td className="py-2 px-1"><span className="px-1.5 py-0.5 rounded-full text-[10px]" style={{ backgroundColor: u.active ? "var(--gold-subtle)" : "var(--bg-surface-hover)", color: u.active ? "var(--gold)" : "var(--text-dim)" }}>{u.active ? "活跃" : "停用"}</span></td>
                  <td className="py-2 px-1 t-muted whitespace-nowrap">{new Date(u.createdAt).toLocaleDateString("zh-CN")}</td>
                  <td className="py-2 px-2 text-right whitespace-nowrap">
                    <button onClick={async () => { await fetch("/api/admin/subscribers", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-token": token }, body: JSON.stringify({ action: u.active ? "deactivate" : "activate", email: u.email }) }); fetchBot(); }} className="text-[10px] px-2 py-1 rounded-lg" style={{ minHeight: "2rem", backgroundColor: "var(--bg-surface-hover)", color: "var(--gold)", border: "1px solid var(--border-subtle)" }}>{u.active ? "停用" : "启用"}</button>
                    <button onClick={async () => { if (!confirm("确定删除 " + u.email + " ?(GDPR 删除权)")) return; await fetch("/api/admin/subscribers", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-token": token }, body: JSON.stringify({ action: "delete", email: u.email }) }); fetchBot(); }} className="text-[10px] px-2 py-1 rounded-lg ml-1" style={{ minHeight: "2rem", backgroundColor: "var(--bg-surface-hover)", color: "var(--vermilion)", border: "1px solid var(--border-subtle)" }}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {subsList.length > 10 && (() => {
          const total = Math.ceil(subsList.length / 10);
          return (
          <div className="flex flex-wrap justify-center items-center gap-1 mt-3">
            <button onClick={() => setSubsPage(p => Math.max(1, p - 1))} disabled={subsPage <= 1} className="px-2 py-1 rounded-lg text-[11px]" style={{ minWidth: "1.6rem", minHeight: "2rem", backgroundColor: "var(--bg-surface-hover)", color: "var(--text-muted)", opacity: subsPage <= 1 ? 0.4 : 1 }}>‹</button>
            {pageWindow(subsPage, total).map((p2, i) => p2 === "…" ? <span key={"e" + i} className="px-1 text-[11px] t-muted">…</span> : (
              <button key={p2} onClick={() => setSubsPage(p2)} className="px-2 py-1 rounded-lg text-[11px]" style={{ minWidth: "1.6rem", minHeight: "2rem", backgroundColor: subsPage === p2 ? "var(--gold)" : "var(--bg-surface-hover)", color: subsPage === p2 ? "var(--bg-deep)" : "var(--text-muted)" }}>{p2}</button>
            ))}
            <button onClick={() => setSubsPage(p => Math.min(total, p + 1))} disabled={subsPage >= total} className="px-2 py-1 rounded-lg text-[11px]" style={{ minWidth: "1.6rem", minHeight: "2rem", backgroundColor: "var(--bg-surface-hover)", color: "var(--text-muted)", opacity: subsPage >= total ? 0.4 : 1 }}>›</button>
          </div>
          );
        })()}
      </div>

      {/* Daily Social Posts */}
      <DailySocialPosts token={token} />

      <p className="text-center text-xs t-muted mt-8">
        Admin dashboard — protected by token. Set <code className="bg-chip px-1 rounded">ADMIN_TOKEN</code> in your environment variables.
      </p>
    </div>
  );
}
