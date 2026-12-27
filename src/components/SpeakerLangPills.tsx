import { Link } from "@/navigation";
import { LANG_NAMES, SPEAKER_LANGS, type SpeakerLang } from "@/lib/speaker-i18n";

// /speaker 系列页面的五语言切换(中/英/俄/日/乌,中文面向海外华人)。切换即 ?lang= 参数,保留当前 URL 语言前缀。
export default function SpeakerLangPills({ current, pathname }: { current: SpeakerLang; pathname: "/speaker" | "/speaker/kit" | "/speaker/upgrade" }) {
  return (
    <div className="flex flex-wrap justify-center gap-1.5 mb-6" role="group" aria-label="Language">
      {SPEAKER_LANGS.map(l => {
        const active = l === current;
        return (
          <Link
            key={l}
            href={{ pathname, query: { lang: l } }}
            aria-current={active ? "true" : undefined}
            className="px-3 py-1 rounded-full text-xs font-semibold border"
            style={
              active
                ? { borderColor: "var(--gold)", color: "var(--bg-deep)", backgroundColor: "var(--gold)" }
                : { borderColor: "var(--border-medium)", color: "var(--text-body)", backgroundColor: "var(--bg-surface)" }
            }
          >
            {LANG_NAMES[l]}
          </Link>
        );
      })}
    </div>
  );
}
