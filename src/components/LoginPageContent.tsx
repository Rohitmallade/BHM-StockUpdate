"use client";

import Image from "next/image";
import { LoginForm } from "@/components/LoginForm";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";

export function LoginPageContent() {
  const { t } = useLanguage();

  return (
    <div className="bakery-grain flex min-h-full flex-col">
      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <LanguageToggle variant="light" />
      </div>

      <div className="grid min-h-full flex-1 lg:grid-cols-2">
        <section className="relative flex flex-col items-center justify-center bg-[var(--navy)] px-8 py-16 text-center text-white lg:min-h-[calc(100vh-120px)] lg:py-24">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M40 8 L46 36 L40 64 L34 36 Z' fill='%23e4c76b'/%3E%3C/svg%3E")`,
              backgroundSize: "56px 56px",
            }}
          />
          <div className="gold-rule absolute bottom-0 left-0 right-0" />
          <div className="relative z-10 max-w-sm">
            <Image
              src="/logo.png"
              alt="Biebelhausener Mühle"
              width={200}
              height={230}
              className="mx-auto h-auto w-44 drop-shadow-2xl sm:w-52"
              priority
            />
            <p
              className="mt-6 text-sm font-medium uppercase tracking-[0.25em] text-[var(--gold-light)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              {t("since1647")}
            </p>
            <p
              className="mt-4 text-2xl italic leading-snug text-[var(--gold-pale)] sm:text-3xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              {t("brandTagline")}
            </p>
          </div>
        </section>

        <section className="flex flex-col items-center justify-center px-6 py-12 sm:px-12 lg:min-h-[calc(100vh-120px)] lg:py-20">
          <div className="w-full max-w-md">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--gold)]">
              {t("stockSystem")}
            </p>
            <h1
              className="mt-2 text-3xl font-semibold text-[var(--navy)] sm:text-4xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              {t("loginWelcome")}
            </h1>
            <p className="mt-3 text-[var(--muted)]">{t("loginHelp")}</p>

            <div className="bakery-card bakery-card-gold mt-8 p-6 sm:p-8">
              <LoginForm />
            </div>

            <p className="mt-6 text-center text-sm text-[var(--muted)]">
              {t("contactHq")}
            </p>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
