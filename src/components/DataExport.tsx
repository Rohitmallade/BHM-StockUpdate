"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

type Props = {
  stores: { id: string; name: string }[];
  products: { id: string; name: string; category: string }[];
};

export function DataExport({ stores, products }: Props) {
  const { t } = useLanguage();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedStore, setSelectedStore] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleExport() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);
      if (selectedStore) params.append("storeId", selectedStore);
      if (selectedProduct) params.append("productId", selectedProduct);

      const response = await fetch(`/api/export?${params.toString()}`);
      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `stock-export-${startDate || "all"}-${endDate || "all"}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Export error:", error);
      alert("Export fehlgeschlagen");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bakery-card p-4">
      <h3 className="mb-4 text-lg font-semibold text-[var(--navy)]">
        Daten Export
      </h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--muted)]">
            Von Datum
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-lg border-2 border-[var(--line)] bg-[var(--cream)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--muted)]">
            Bis Datum
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full rounded-lg border-2 border-[var(--line)] bg-[var(--cream)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--muted)]">
            Filiale
          </label>
          <select
            value={selectedStore}
            onChange={(e) => setSelectedStore(e.target.value)}
            className="w-full rounded-lg border-2 border-[var(--line)] bg-[var(--cream)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
          >
            <option value="">Alle Filialen</option>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--muted)]">
            Produkt
          </label>
          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            className="w-full rounded-lg border-2 border-[var(--line)] bg-[var(--cream)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
          >
            <option value="">Alle Produkte</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <button
          onClick={handleExport}
          disabled={loading}
          className="btn-primary px-6 py-2 disabled:opacity-60"
        >
          {loading ? "Exportiere..." : "CSV Export"}
        </button>
      </div>
    </div>
  );
}
