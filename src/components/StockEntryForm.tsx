"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { translateCategory } from "@/lib/i18n/translations";

export type ProductRow = {
  id: string;
  name: string;
  category: string;
  sortOrder: number;
};

type Props = {
  products: ProductRow[];
  businessDate: string;
  dateLabel: string;
  initialQuantities?: Record<string, number | null>;
};

export function StockEntryForm({ products, businessDate, dateLabel, initialQuantities }: Props) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [quantities, setQuantities] = useState<Record<string, string>>(() => {
    if (initialQuantities) {
      const initial: Record<string, string> = {};
      for (const [id, qty] of Object.entries(initialQuantities)) {
        if (qty !== null) {
          initial[id] = qty.toString();
        }
      }
      return initial;
    }
    return {};
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const grouped = useMemo(() => {
    const map = new Map<string, ProductRow[]>();
    for (const p of products) {
      const list = map.get(p.category) ?? [];
      list.push(p);
      map.set(p.category, list);
    }
    return Array.from(map.entries());
  }, [products]);

  function setQty(productId: string, value: string) {
    setQuantities((prev) => ({ ...prev, [productId]: value }));
  }

  function fillZero() {
    const next: Record<string, string> = {};
    for (const p of products) next[p.id] = "0";
    setQuantities(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);

    const items = products.map((p) => ({
      productId: p.id,
      quantity: parseInt(quantities[p.id] ?? "0", 10) || 0,
    }));

    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessDate, items }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || t("saveFailed"));
      return;
    }

    setSuccess(true);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bakery-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="text-sm text-[var(--muted)]">{t("endOfDayFor")}</p>
          <p
            className="text-xl font-semibold text-[var(--navy)]"
            style={{ fontFamily: "var(--font-display), Georgia, serif" }}
          >
            {dateLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={fillZero}
          className="rounded-lg border border-[var(--line)] bg-[var(--cream)] px-3 py-2 text-sm font-medium text-[var(--navy)] transition hover:border-[var(--gold)]"
        >
          {t("setAllZero")}
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      {success && (
        <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
          {t("saveSuccess")}
        </p>
      )}

      {grouped.map(([category, items]) => (
        <section key={category} className="bakery-card overflow-hidden">
          <h2
            className="border-b border-[var(--line)] bg-[var(--navy)] px-4 py-3 text-sm font-semibold uppercase tracking-widest text-[var(--gold-light)]"
            style={{ fontFamily: "var(--font-display), Georgia, serif" }}
          >
            {translateCategory(category, locale)}
          </h2>
          <ul className="divide-y divide-[var(--line)]">
            {items.map((product) => (
              <li
                key={product.id}
                className="flex items-center justify-between gap-4 bg-white px-4 py-3.5 sm:px-5"
              >
                <span className="text-sm font-medium sm:text-base">{product.name}</span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={quantities[product.id] ?? ""}
                  onChange={(e) => setQty(product.id, e.target.value)}
                  placeholder="0"
                  className="w-24 rounded-xl border-2 border-[var(--line)] bg-[var(--cream)] px-3 py-2 text-center text-lg font-bold text-[var(--navy)] outline-none focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20"
                />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <button
        type="submit"
        disabled={loading}
        className="btn-primary sticky bottom-4 w-full py-4 text-lg disabled:opacity-60"
      >
        {loading ? t("saving") : t("submitStock")}
      </button>
    </form>
  );
}
