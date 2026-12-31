"use client";
import { useEffect, useRef, useState } from "react";
import { trackClick } from "@/lib/track";

// 主页智能助手挂件 — promisteck 真人节奏:正在输入…随机 0.5-1.1s → 整段一次弹出(无打字机)
type Msg = { role: "user" | "bot"; text: string };

const UI: Record<string, { open: string; teaser: string; title: string; sub: string; placeholder: string; send: string; typing: string; disclaimer: string; chips: string[] }> = {
  en: { teaser: "Ask your 2027 fortune", chips: ["My zodiac fortune", "Is 2027-06-15 good for a wedding?", "Today's hexagram", "Give me a Chinese name", "How do I set up the Alexa skill?"], open: "Chat", title: "Chinese Culture Studio", sub: "Ask about your zodiac, a lucky date, or your name.", placeholder: "Type here…", send: "Send", typing: "typing…", disclaimer: "AI assistant · entertainment & cultural learning only" },
  ru: { teaser: "Спросите про 2027", chips: ["Мой гороскоп на 2027", "2027-06-15 — удачный день для свадьбы?", "Гексаграмма дня", "Подберите мне китайское имя", "Как установить навык Alexa?"], open: "Чат", title: "Chinese Culture Studio", sub: "Спросите про знак зодиака, удачную дату или имя.", placeholder: "Напишите…", send: "Отправить", typing: "печатает…", disclaimer: "ИИ-ассистент · только для развлечения и культурного просвещения" },
  ja: { teaser: "2027年の運勢を聞く", chips: ["私の2027年運勢", "2027年6月15日は結婚に吉?", "今日の卦", "中国名を作って", "Alexa スキルの設定方法は?"], open: "チャット", title: "Chinese Culture Studio", sub: "干支や吉日、名前について聞いてください。", placeholder: "入力…", send: "送信", typing: "入力中…", disclaimer: "AIアシスタント · 娯楽・文化学習目的" },
  uk: { teaser: "Запитайте про 2027", chips: ["Мій гороскоп на 2027", "2027-06-15 — вдалий день для весілля?", "Гексаграма дня", "Доберіть мені китайське ім'я", "Як встановити навичку Alexa?"], open: "Чат", title: "Chinese Culture Studio", sub: "Запитайте про знак зодіаку, вдалу дату чи ім'я.", placeholder: "Введіть…", send: "Надіслати", typing: "друкує…", disclaimer: "AI-асистент · лише для розваги та культурного навчання" },
};

export default function BotWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const [interacted, setInteracted] = useState(false);
  // 引导气泡每会话只弹一次(12/30 全站挂载后翻页不重复骚扰)
  const [teaser, setTeaser] = useState(() => {
    if (typeof window === "undefined") return true;
    return sessionStorage.getItem("cc_bot_teaser") !== "1";
  });
  const recRef = useRef<{ stop: () => void } | null>(null);
  const sessionRef = useRef<string>(typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2));
  const bottomRef = useRef<HTMLDivElement>(null);
  const locale = typeof window !== "undefined" ? (window.location.pathname.split("/")[1] || "en") : "en";
  const u = UI[locale] || UI.en;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing]);

  // 首访引导气泡: 8 秒后自动消失; 用户点开即永久关闭(每会话只弹一次)
  useEffect(() => {
    if (!teaser) return;
    const t = setTimeout(() => {
      setTeaser(false);
      try { sessionStorage.setItem("cc_bot_teaser", "1"); } catch {}
    }, 8000);
    return () => clearTimeout(t);
  }, [teaser]);

  function startVoice() {
    const w = window as unknown as { webkitSpeechRecognition?: new () => { lang: string; interimResults: boolean; onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void; onend: () => void; start: () => void; stop: () => void } };
    if (!w.webkitSpeechRecognition) { setInput(u.placeholder + " (语音仅 Chrome/Edge 支持)"); return; }
    const rec = new w.webkitSpeechRecognition();
    const localeMap: Record<string, string> = { en: "en-US", ru: "ru-RU", ja: "ja-JP", uk: "uk-UA" };
    rec.lang = localeMap[locale] || "en-US";
    rec.interimResults = false;
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setInput(text);
      setMsgs(m => [...m, { role: "user", text }]);
      setInput("");
      sendWith(text);
    };
    rec.onend = () => setListening(false);
    rec.start();
    setListening(true);
    recRef.current = rec;
  }

  function stopVoice() { recRef.current?.stop(); setListening(false); }

  function renderText(text: string) {
    const parts = text.split(/(https?:\/\/\S+)/g);
    return parts.map((part, j) => {
      if (part.startsWith("http")) {
        return (
          <a key={j} href={part} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: "var(--gold)" }}>
            {part}
          </a>
        );
      }
      return <span key={j}>{part}</span>;
    });
  }

  async function send() { await sendWith(input.trim()); }

  async function sendWith(text: string) {
    if (!text || busy) return;
    setInput("");
    trackClick("bot_message_sent");
    setMsgs(m => [...m, { role: "user", text }]);
    setBusy(true);
    setTyping(true);
    const delay = 500 + Math.random() * 600; // 真人节奏
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...msgs.map(m => ({ role: m.role, content: m.text })), { role: "user", content: text }], sessionId: sessionRef.current, referrer: document.referrer || "", page: window.location.pathname }),
      });
      const data = await res.json();
      const reply = data.reply || data.error || "…";
      setTimeout(() => {
        setTyping(false);
        setMsgs(m => [...m, { role: "bot", text: String(reply) }]);
        setBusy(false);
      }, delay);
    } catch {
      setTimeout(() => {
        setTyping(false);
        setMsgs(m => [...m, { role: "bot", text: "网络有点抖,再试一次?" }]);
        setBusy(false);
      }, delay);
    }
  }

  // 中控/admin 路径不显示机器人(12/30 全站挂载后排他); mounted 门控保证 admin 的 SSR HTML 也不带机器人,无闪屏
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isAdminPath = typeof window !== "undefined" && /\/admin/.test(window.location.pathname);
  if (!mounted || isAdminPath) return null;

  return (
    <>
      <button
        onClick={() => { setOpen(o => { if (!o) trackClick("bot_open"); return !o; }); setInteracted(true); setTeaser(false); }}
        aria-label={u.open}
        title={u.title}
        className={"fixed bottom-4 right-4 z-[110] rounded-full px-4 py-3 text-sm font-bold flex items-center gap-2 transition-transform hover:scale-105 " + (interacted ? "" : "bot-pulse")}
        style={{ background: "linear-gradient(135deg, var(--gold), var(--gold-light))", color: "var(--bg-deep)", boxShadow: "0 4px 20px rgba(201,169,110,0.45)", minHeight: "2.5rem" }}
      >
        <span className="text-lg">💬</span>
        <span>{u.open}</span>
        <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold" style={{ backgroundColor: "var(--bg-deep)", color: "var(--gold)" }}>AI</span>
      </button>

      {/* 首访引导气泡 */}
      {teaser && !open && (
        <button
          onClick={() => { setOpen(true); setInteracted(true); setTeaser(false); trackClick("bot_open"); }}
          className="fixed bottom-20 right-4 z-[110] rounded-2xl px-4 py-2 text-xs font-medium"
          style={{ backgroundColor: "var(--bg-surface)", color: "var(--gold)", border: "1px solid var(--gold)", boxShadow: "0 8px 24px rgba(0,0,0,0.4)", animation: "botPulse 2.6s ease-in-out infinite" }}
        >
          ✨ {u.teaser}
        </button>
      )}

      {open && (
        <div className="fixed bottom-20 right-4 z-[110] w-[calc(100vw-2rem)] max-w-sm rounded-2xl border overflow-hidden"
          style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)", boxShadow: "0 12px 40px rgba(0,0,0,0.5)" }}>
          <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold" style={{ color: "var(--gold)" }}>✦ {u.title}</p>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold" style={{ backgroundColor: "var(--gold-subtle)", color: "var(--gold)", border: "1px solid var(--border-medium)" }}>AI</span>
            </div>
            <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{u.sub}</p>
          </div>

          <div className="h-80 overflow-y-auto px-3 py-3 space-y-2" style={{ backgroundColor: "var(--bg-deep)" }}>
            {msgs.length === 0 && (
              <div className="text-xs text-center mt-6 px-2 space-y-2">
                <p className="text-[10px]" style={{ color: "var(--text-dim)" }}>try:</p>
                {(u.chips || []).map(q => (
                  <button key={q} onClick={() => sendWith(q)} className="block w-full text-left px-3 py-2 rounded-lg text-xs transition-opacity hover:opacity-80" style={{ backgroundColor: "var(--bg-surface-hover)", color: "var(--text-body)", border: "1px solid var(--border-subtle)", minHeight: "2.5rem" }}>{q}</button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap ${m.role === "user" ? "btn-primary" : ""}`}
                  style={m.role === "user" ? {} : { backgroundColor: "var(--bg-surface-hover)", color: "var(--text-primary)", border: "1px solid var(--border-subtle)" }}>
                  {renderText(m.text)}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-3 py-2 text-xs" style={{ backgroundColor: "var(--bg-surface-hover)", color: "var(--text-muted)", border: "1px solid var(--border-subtle)" }}>
                  {u.typing}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="px-3 py-2 flex gap-2" style={{ borderTop: "1px solid var(--border-subtle)" }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") send(); }}
              placeholder={u.placeholder}
              className="flex-1 rounded-lg px-3 py-2 text-sm input-dark"
              style={{ minHeight: "2.5rem" }}
            />
            <button
              onPointerDown={startVoice}
              onPointerUp={stopVoice}
              onPointerLeave={() => { if (listening) stopVoice(); }}
              aria-label="voice"
              className="px-3 rounded-lg text-sm font-semibold"
              style={{ minHeight: "2.5rem", minWidth: "2.5rem", backgroundColor: listening ? "var(--vermilion)" : "var(--gold-subtle)", color: listening ? "#fff" : "var(--gold)", border: "1px solid var(--border-medium)" }}
            >
              🎤
            </button>
            <button onClick={send} disabled={busy} className="btn-primary px-4 rounded-lg text-sm font-semibold" style={{ minHeight: "2.5rem" }}>
              {u.send}
            </button>
          </div>
          <p className="text-center text-[9px] py-1" style={{ color: "var(--text-dim)" }}>{u.disclaimer}</p>
        </div>
      )}
    </>
  );
}
