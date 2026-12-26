"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/navigation";
import { useTransition } from "react";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [, startTransition] = useTransition();

  function switchTo(target: string) {
    if (target === locale) return;
    startTransition(() => {
      router.replace(pathname, { locale: target });
    });
  }

  return (
    <span className="flex items-center gap-1 text-xs font-medium">
      <button
        onClick={() => switchTo("en")}
        className={`hover:t-pri transition-colors ${locale === "en" ? "t-pri font-bold" : "t-muted"}`}
        aria-label="Switch to English"
      >
        EN
      </button>
      <span className="t-muted">|</span>
      <button
        onClick={() => switchTo("ru")}
        className={`hover:t-pri transition-colors ${locale === "ru" ? "t-pri font-bold" : "t-muted"}`}
        aria-label="Переключить на русский"
      >
        RU
      </button>
      <span className="t-muted">|</span>
      <button
        onClick={() => switchTo("ja")}
        className={`hover:t-pri transition-colors ${locale === "ja" ? "t-pri font-bold" : "t-muted"}`}
        aria-label="日本語に切り替え"
      >
        JA
      </button>
      <span className="t-muted">|</span>
      <button
        onClick={() => switchTo("ko")}
        className={`hover:t-pri transition-colors ${locale === "ko" ? "t-pri font-bold" : "t-muted"}`}
        aria-label="한국어로 전환"
      >
        KO
      </button>
      <span className="t-muted">|</span>
      <button
        onClick={() => switchTo("uk")}
        className={`hover:t-pri transition-colors ${locale === "uk" ? "t-pri font-bold" : "t-muted"}`}
        aria-label="Перемкнути на українську"
      >
        UA
      </button>
    </span>
  );
}
