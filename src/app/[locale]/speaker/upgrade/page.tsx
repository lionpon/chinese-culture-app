import type { Metadata } from "next";
import SpeakerLangPills from "@/components/SpeakerLangPills";
import UpgradeClient from "./UpgradeClient";
import { resolveSpeakerLang, upgradePage as copy } from "@/lib/speaker-i18n";

export const metadata: Metadata = {
  title: "Speaker Upgrade — Commercial Plan ($9.9 / 30 days)",
  description: "Upgrade your Chinese Culture Studio voice skill to the commercial plan: 2,000 calls per day for 30 days, one-time payment via PayPal.",
  robots: "noindex",
};

export const dynamic = "force-dynamic";

export default function SpeakerUpgradePage({ params, searchParams }: { params: { locale: string }; searchParams: { lang?: string } }) {
  const lang = resolveSpeakerLang(searchParams.lang, params.locale);
  const t = copy[lang];
  return (
    <div>
      <SpeakerLangPills current={lang} pathname="/speaker/upgrade" />
      <UpgradeClient t={t} />
    </div>
  );
}
