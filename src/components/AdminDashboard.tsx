"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { translateCategory } from "@/lib/i18n/translations";
import { formatBusinessDate } from "@/lib/dates";

type Product = { id: string; name: string; category: string };
type StoreRow = {
  id: string;
  name: string;
  tour: number;
  reported: boolean;
  submittedAt: string | null;
  submittedBy: string | null;
  totalQty: number | null;
  quantities: Record<string, number | null>;
};
type ProductTotal = { name: string; category: string; total: number };
type MissingStore = { id: string; name: string; tour: number };

type Props = {
  businessDate: string;
  storeRows: StoreRow[];
  products: Product[];
  productTotals: ProductTotal[];
  missingStores: MissingStore[];
  reportedCount: number;
  totalStores: number;
};

type Tab = "overview" | "stores" | "products" | "missing";

export function AdminDashboard({
  businessDate,
  storeRows,
  products,
  productTotals,
  missingStores,
  reportedCount,
  totalStores,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, t } = useLanguage();
  const tab = (searchParams.get("tab") as Tab) || "overview";

  function setTab(next: Tab) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    router.push(`/admin?${params.toString()}`);
  }

  function setDate(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("date", next);
    router.push(`/admin?${params.toString()}`);
  }

  const storeHref = (id: string) =>
    `/admin/store/${id}?date=${businessDate}`;

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: t("tabOverview") },
    { id: "stores", label: t("tabStores") },
    { id: "products", label: t("tabProducts") },
    {
      id: "missing",
      label: `${t("tabMissing")} (${missingStores.length})`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bakery-card bakery-card-gold flex flex-wrap items-end justify-between gap-4 p-4">
        <div>
          <p className="text-sm text-[var(--muted)]">{t("date")}</p>
          <input
            type="date"
            value={businessDate}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 rounded-lg border border-[var(--line)] px-3 py-2"
          />
          <p className="mt-1 text-xs text-[var(--muted)]">
            {formatBusinessDate(businessDate)}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat
            label={t("reported")}
            value={`${reportedCount} / ${totalStores}`}
          />
          <Stat
            label={t("missing")}
            value={String(missingStores.length)}
            warn={missingStores.length > 0}
          />
          <Stat
            label={t("lastReport")}
            value={
              storeRows.filter((s) => s.reported).length
                ? t("activeToday")
                : "—"
            }
          />
        </div>
      </div>

      <nav className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === item.id
                ? "bg-[var(--navy)] text-[var(--gold-light)] shadow-md"
                : "bakery-card text-[var(--muted)] hover:text-[var(--navy)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title={t("topLeftovers")}>
            <ul className="divide-y divide-[var(--line)]">
              {productTotals.slice(0, 10).map((p) => (
                <li key={p.name} className="flex justify-between py-2 text-sm">
                  <span>
                    <span className="font-medium">{p.name}</span>
                    <span className="ml-2 text-[var(--muted)]">
                      {translateCategory(p.category, locale)}
                    </span>
                  </span>
                  <span className="font-semibold tabular-nums">{p.total}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title={t("storesQuick")}>
            <p className="mb-3 text-xs text-[var(--muted)]">{t("clickStoreHint")}</p>
            <ul className="max-h-96 divide-y divide-[var(--line)] overflow-y-auto">
              {storeRows.map((s) => (
                <li key={s.id}>
                  <Link
                    href={storeHref(s.id)}
                    className="flex items-center justify-between py-3 text-sm transition hover:bg-amber-50/50"
                  >
                    <span className="font-medium text-[var(--navy)]">{s.name}</span>
                    {s.reported ? (
                      <span className="text-green-700">
                        {s.totalQty} {t("pieces")} · {t("tour")} {s.tour}
                      </span>
                    ) : (
                      <span className="font-medium text-red-600">
                        {t("notReported")}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      )}

      {tab === "stores" && (
        <Panel title={t("stockPerStore")}>
          <p className="mb-4 text-sm text-[var(--muted)]">{t("storesTableHint")}</p>
          <ul className="space-y-2">
            {storeRows.map((s) => (
              <li key={s.id}>
                <Link
                  href={storeHref(s.id)}
                  className="bakery-card flex items-center justify-between px-4 py-4 transition hover:border-[var(--gold)] hover:shadow-lg"
                >
                  <div>
                    <p className="font-semibold text-[var(--navy)]">{s.name}</p>
                    <p className="text-xs text-[var(--muted)]">
                      {t("tour")} {s.tour}
                      {s.reported && s.submittedBy
                        ? ` · ${s.submittedBy}`
                        : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    {s.reported ? (
                      <>
                        <p className="text-2xl font-bold tabular-nums text-[var(--navy)]">
                          {s.totalQty}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          {t("pieces")} · {t("viewDetails")} →
                        </p>
                      </>
                    ) : (
                      <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-800">
                        {t("notReported")}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {tab === "products" && (
        <div className="space-y-4">
          {Array.from(
            products.reduce((map, p) => {
              const list = map.get(p.category) ?? [];
              list.push(p);
              map.set(p.category, list);
              return map;
            }, new Map<string, Product[]>())
          ).map(([category, catProducts]) => (
            <Panel key={category} title={translateCategory(category, locale)}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--line)]">
                      <th className="py-2 pr-4">{t("product")}</th>
                      <th className="py-2 pr-4">{t("total")}</th>
                      {storeRows
                        .filter((s) => s.reported)
                        .slice(0, 8)
                        .map((s) => (
                          <th
                            key={s.id}
                            className="max-w-[90px] truncate py-2 pr-2 font-normal"
                          >
                            <Link
                              href={storeHref(s.id)}
                              className="text-[var(--navy)] hover:underline"
                            >
                              {s.name.split(",")[0]}
                            </Link>
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody>
                    {catProducts.map((p) => {
                      const total =
                        productTotals.find((row) => row.name === p.name)?.total ?? 0;
                      return (
                        <tr key={p.id} className="border-b border-[var(--line)]/60">
                          <td className="py-2 pr-4 font-medium">{p.name}</td>
                          <td className="py-2 pr-4 font-semibold tabular-nums">
                            {total}
                          </td>
                          {storeRows
                            .filter((s) => s.reported)
                            .slice(0, 8)
                            .map((s) => (
                              <td key={s.id} className="py-2 pr-2 tabular-nums">
                                {s.quantities[p.id] ?? "—"}
                              </td>
                            ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>
          ))}
        </div>
      )}

      {tab === "missing" && (
        <Panel title={t("notReportedYet")}>
          {missingStores.length === 0 ? (
            <p className="text-green-700">{t("allReportedToday")}</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {missingStores.map((s) => (
                <li
                  key={s.id}
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm"
                >
                  <span className="font-semibold text-red-900">{s.name}</span>
                  <span className="mt-1 block text-red-700">
                    {t("tour")} {s.tour}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  warn,
}: {
  label: string;
  value: string;
  warn?: boolean;
}) {
  return (
    <div className="rounded-xl bg-[var(--navy)]/5 px-4 py-3 ring-1 ring-[var(--line)]">
      <p className="text-xs text-[var(--muted)]">{label}</p>
      <p className={`text-xl font-semibold ${warn ? "text-red-700" : "text-[var(--navy)]"}`}>
        {value}
      </p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bakery-card p-4 sm:p-5">
      <h2
        className="mb-4 border-b border-[var(--line)] pb-2 text-lg font-semibold text-[var(--navy)]"
        style={{ fontFamily: "var(--font-display), Georgia, serif" }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
