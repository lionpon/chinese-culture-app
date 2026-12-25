"use client";
import { useState } from "react";
import { Link } from "@/navigation";
import { zodiacKeyFromBirthDate, zodiacAnimals } from "@/data/goat-2027";

// 公历生日 → 生肖(春节分界)→ 直达该生肖 2027 逐月运势
export default function ZodiacBirthFinder({ ui }: { ui: { title: string; subtitle: string; placeholder: string; button: string; error: string; found: string } }) {
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ key: string; name: string } | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setResult(null);
    if (!date) { setError(ui.error); return; }
    const key = zodiacKeyFromBirthDate(date);
    if (!key) { setError(ui.error); return; }
    const animal = zodiacAnimals.find(a => a.key === key)!;
    setResult({ key, name: animal.nameEn });
  };

  return (
    <div className="rounded-xl border p-4" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-surface)" }}>
      <p className="text-sm font-semibold mb-1" style={{ color: "var(--gold)" }}>{ui.title}</p>
      <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>{ui.subtitle}</p>
      <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="date" value={date} onChange={e => setDate(e.target.value)}
          min="1924-01-01" max="2028-12-31"
          className="flex-1 rounded-lg border px-3 py-2 text-sm" style={{ borderColor: "var(--border-medium)", backgroundColor: "var(--bg-card)", color: "var(--text-primary)", minHeight: "2.5rem" }}
          aria-label={ui.placeholder}
        />
        <button type="submit" className="btn-primary px-4 py-2 rounded-lg text-sm font-medium" style={{ minHeight: "2.5rem" }}>{ui.button}</button>
      </form>
      {error && <p className="text-xs mt-2" style={{ color: "var(--vermilion)" }}>{error}</p>}
      {result && (
        <p className="text-sm mt-3">
          {ui.found}{" "}
          <Link href={`/goat-2027/${result.key}`} className="font-semibold underline" style={{ color: "var(--gold)" }}>
            {result.name} →
          </Link>
        </p>
      )}
    </div>
  );
}
