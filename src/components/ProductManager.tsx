"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { translateCategory } from "@/lib/i18n/translations";

type Product = {
  id: string;
  name: string;
  category: string;
  sortOrder: number;
  isActive: boolean;
};

export function ProductManager() {
  const { locale, t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const res = await fetch("/api/products?all=1");
    const data = await res.json();
    if (!res.ok) {
      setLoading(false);
      setError(data.error || t("loadProductsFailed"));
      return;
    }
    setProducts(data.products);
    setLoading(false);
  }, [t]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await fetch("/api/products?all=1");
      const data = await res.json();
      if (cancelled) return;
      if (!res.ok) {
        setError(data.error || t("loadProductsFailed"));
        setLoading(false);
        return;
      }
      setProducts(data.products);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return Array.from(set).sort();
  }, [products]);

  const activeGrouped = useMemo(() => {
    const map = new Map<string, Product[]>();
    for (const p of products.filter((x) => x.isActive)) {
      const list = map.get(p.category) ?? [];
      list.push(p);
      map.set(p.category, list);
    }
    return Array.from(map.entries());
  }, [products]);

  const inactive = products.filter((p) => !p.isActive);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, category }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error || t("addProductFailed"));
      return;
    }
    setName("");
    await load();
  }

  async function handleRemove(id: string, productName: string) {
    if (!confirm(t("confirmRemoveProduct", { name: productName }))) return;
    setRemovingId(id);
    setError("");
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    setRemovingId(null);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || t("removeProductFailed"));
      return;
    }
    await load();
  }

  async function handleRestore(id: string) {
    setError("");
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: true }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || t("restoreProductFailed"));
      return;
    }
    await load();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin"
        className="inline-flex text-sm font-medium text-[var(--navy)] hover:underline"
      >
        ← {t("backToDashboard")}
      </Link>

      <div className="bakery-card bakery-card-gold p-5 sm:p-6">
        <h2
          className="text-xl font-semibold text-[var(--navy)]"
          style={{ fontFamily: "var(--font-display), Georgia, serif" }}
        >
          {t("addProduct")}
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("addProductHint")}</p>
        <form onSubmit={handleAdd} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-1">
            <span className="mb-1 block text-sm font-semibold text-[var(--navy)]">
              {t("productName")}
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--cream)] px-3 py-2.5"
              required
            />
          </label>
          <label className="block sm:col-span-1">
            <span className="mb-1 block text-sm font-semibold text-[var(--navy)]">
              {t("category")}
            </span>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              list="product-categories"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--cream)] px-3 py-2.5"
              required
            />
            <datalist id="product-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary px-6 py-2.5 disabled:opacity-60"
            >
              {saving ? t("saving") : t("addProductButton")}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-[var(--muted)]">{t("loading")}</p>
      ) : (
        <>
          <p className="text-sm text-[var(--muted)]">
            {t("activeProductCount", {
              count: products.filter((p) => p.isActive).length,
            })}
          </p>

          <div className="space-y-4">
            {activeGrouped.map(([cat, items]) => (
              <section key={cat} className="bakery-card overflow-hidden">
                <h3
                  className="bg-[var(--navy)] px-4 py-2.5 text-sm font-semibold uppercase tracking-wide text-[var(--gold-light)]"
                  style={{ fontFamily: "var(--font-display), Georgia, serif" }}
                >
                  {translateCategory(cat, locale)}
                </h3>
                <ul className="divide-y divide-[var(--line)]">
                  {items.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <span className="font-medium">{p.name}</span>
                      <button
                        type="button"
                        onClick={() => handleRemove(p.id, p.name)}
                        disabled={removingId === p.id}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-800 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        {removingId === p.id ? "…" : t("removeProduct")}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          {inactive.length > 0 && (
            <section className="bakery-card border-dashed p-4">
              <h3 className="text-sm font-semibold text-[var(--muted)]">
                {t("inactiveProducts")}
              </h3>
              <ul className="mt-3 space-y-2">
                {inactive.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="text-[var(--muted)]">
                      {p.name}{" "}
                      <span className="text-xs">({p.category})</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRestore(p.id)}
                      className="text-[var(--navy)] underline"
                    >
                      {t("restoreProduct")}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
