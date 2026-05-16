"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useLanguage } from "@/components/LanguageProvider";

type Props = {
  title: string;
  subtitle?: string;
  badge?: string;
  homeHref?: string;
  showProductsLink?: boolean;
};

export function Header({ title, subtitle, badge, homeHref, showProductsLink }: Props) {
  const router = useRouter();
  const { t } = useLanguage();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const logoLink = homeHref ?? "/";

  return (
    <header className="relative overflow-hidden bg-[var(--navy)] text-white shadow-lg">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 4 L34 28 L30 52 L26 28 Z' fill='%23c9a227'/%3E%3C/svg%3E")`,
          backgroundSize: "40px 40px",
        }}
      />
      <div className="gold-rule absolute bottom-0 left-0 right-0" />
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <Link href={logoLink} className="shrink-0 transition hover:opacity-90">
            <Image
              src="/logo.png"
              alt="Biebelhausener Mühle"
              width={56}
              height={64}
              className="h-14 w-auto object-contain"
              priority
            />
          </Link>
          <div className="min-w-0 border-l border-white/20 pl-4">
            <p
              className="truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--gold-light)] sm:text-xs"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              {t("brandName")}
            </p>
            <h1
              className="truncate text-lg font-semibold sm:text-xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="truncate text-sm text-white/75">{subtitle}</p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {showProductsLink && (
            <Link
              href="/admin/products"
              className="hidden rounded-lg border border-[var(--gold)]/50 bg-[var(--gold)]/10 px-3 py-2 text-xs font-semibold text-[var(--gold-light)] transition hover:bg-[var(--gold)]/20 sm:inline"
            >
              {t("manageProducts")}
            </Link>
          )}
          {badge && (
            <span className="hidden rounded-full bg-[var(--gold)] px-3 py-1 text-xs font-bold text-[var(--navy-deep)] md:inline">
              {badge}
            </span>
          )}
          <LanguageToggle />
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-white/30 bg-white/5 px-3 py-2 text-sm font-medium backdrop-blur-sm transition hover:bg-white/15"
          >
            {t("logout")}
          </button>
        </div>
      </div>
    </header>
  );
}
