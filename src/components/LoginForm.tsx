"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";

export function LoginForm() {
  const router = useRouter();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || t("loginFailed"));
      return;
    }

    router.push(data.redirect);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-[var(--navy)]">
          {t("email")}
        </span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-[var(--line)] bg-[var(--cream)] px-4 py-3 text-[var(--ink)] outline-none transition focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/25"
          placeholder="filiale@bhm.de"
          required
          autoComplete="username"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-[var(--navy)]">
          {t("password")}
        </span>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-[var(--line)] bg-[var(--cream)] px-4 py-3 text-[var(--ink)] outline-none transition focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/25"
          required
          autoComplete="current-password"
        />
      </label>
      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full py-3.5 text-base disabled:opacity-60"
      >
        {loading ? t("loggingIn") : t("login")}
      </button>
    </form>
  );
}
