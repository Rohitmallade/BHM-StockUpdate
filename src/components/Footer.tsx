"use client";

import { useLanguage } from "@/components/LanguageProvider";

export function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[var(--line)] bg-[var(--navy-deep)] text-white">
      <div className="gold-rule" />
      <div className="mx-auto max-w-6xl px-4 py-8 text-center sm:px-6">
        <p
          className="font-[family-name:var(--font-display)] text-xl italic text-[var(--gold-light)]"
          style={{ fontFamily: "var(--font-display), Georgia, serif" }}
        >
          {t("brandTagline")}
        </p>
        <p className="mt-2 text-sm text-white/50">
          Biebelhausener Mühle · Seit 1647 · {year}
        </p>
      </div>
    </footer>
  );
}
