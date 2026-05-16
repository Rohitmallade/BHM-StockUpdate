"use client";

import { useSyncExternalStore } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import type { Locale } from "@/lib/i18n/translations";

type Variant = "dark" | "light";

export function LanguageToggle({
  className = "",
  variant = "dark",
}: {
  className?: string;
  variant?: Variant;
}) {
  const { locale, setLocale } = useLanguage();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const wrap =
    variant === "dark"
      ? "bg-white/10 ring-white/20"
      : "bg-[var(--navy)]/5 ring-[var(--line)]";
  const active =
    variant === "dark"
      ? "bg-[var(--gold)] text-[var(--navy)]"
      : "bg-[var(--navy)] text-white";
  const idle =
    variant === "dark"
      ? "text-white/80 hover:text-white"
      : "text-[var(--muted)] hover:text-[var(--navy)]";

  return (
    <div
      className={`inline-flex rounded-lg p-0.5 ring-1 ${wrap} ${className}`}
      role="group"
      aria-label="Language"
      suppressHydrationWarning
    >
      {(["de", "en"] as Locale[]).map((code) => {
        const isActive = mounted && locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition ${
              isActive ? active : idle
            }`}
            suppressHydrationWarning
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
