"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { translateCategory } from "@/lib/i18n/translations";
import { formatBusinessDate } from "@/lib/dates";

type ProductItem = {
  id: string;
  name: string;
  category: string;
  quantity: number | null;
};

type Props = {
  store: {
    id: string;
    name: string;
    storeNo: string;
    tour: number;
    lager: number;
    frisch: number;
  };
  businessDate: string;
  reported: boolean;
  totalQty: number | null;
  grouped: [string, ProductItem[]][];
  submittedAt: string | null;
  submittedBy: string | null;
};

export function StoreStockDetail({
  store,
  businessDate,
  reported,
  totalQty,
  grouped,
  submittedAt,
  submittedBy,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, t } = useLanguage();

  function setDate(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("date", next);
    router.push(`/admin/store/${store.id}?${params.toString()}`);
  }

  return (
    <div className="space-y-6">
      <Link
        href={`/admin?date=${businessDate}&tab=stores`}
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--navy)] hover:underline"
      >
        ← {t("backToDashboard")}
      </Link>

      <div className="rounded-2xl bg-[var(--navy)] p-5 text-white shadow-lg sm:p-6">
        <h1 className="text-2xl font-bold sm:text-3xl">{store.name}</h1>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-white/80">
          <span>
            {t("storeNo")}: {store.storeNo}
          </span>
          <span>
            {t("tour")}: {store.tour}
          </span>
          <span>
            {t("warehouse")}: {store.lager}
          </span>
          <span>
            {t("fresh")}: {store.frisch}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-white/20 pt-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-white/60">{t("date")}</p>
            <input
              type="date"
              value={businessDate}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 rounded-lg border-0 bg-white/10 px-3 py-2 text-white"
            />
            <p className="mt-1 text-xs text-white/60">
              {formatBusinessDate(businessDate)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wide text-white/60">
              {t("totalRemaining")}
            </p>
            <p className="text-4xl font-bold tabular-nums text-[var(--gold)]">
              {reported ? totalQty : "—"}
            </p>
            <p className="text-sm text-white/70">{t("piecesShort")}</p>
          </div>
        </div>
      </div>

      {!reported ? (
        <div className="rounded-2xl border-2 border-dashed border-red-200 bg-red-50 p-8 text-center">
          <p className="text-lg font-semibold text-red-900">{t("noSubmission")}</p>
          <p className="mt-2 text-sm text-red-700">{t("noSubmissionHint")}</p>
        </div>
      ) : (
        <>
          {submittedAt && (
            <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-900">
              {t("submittedAt")}{" "}
              {new Date(submittedAt).toLocaleString(locale === "de" ? "de-DE" : "en-GB")}{" "}
              {submittedBy && (
                <>
                  {t("submittedBy")} {submittedBy}
                </>
              )}
            </p>
          )}

          <div className="space-y-4">
            {grouped.map(([category, items]) => (
              <section
                key={category}
                className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm"
              >
                <h2 className="bg-[var(--navy)] px-4 py-3 text-sm font-semibold uppercase tracking-wide text-white">
                  {translateCategory(category, locale)}
                </h2>
                <ul className="divide-y divide-[var(--line)]">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 px-4 py-4 sm:px-5"
                    >
                      <span className="font-medium text-[var(--ink)]">{item.name}</span>
                      <div className="flex items-center gap-2 text-right">
                        <span
                          className={`min-w-12 rounded-xl px-4 py-2 text-center text-xl font-bold tabular-nums ${
                            (item.quantity ?? 0) > 0
                              ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200"
                              : "bg-gray-50 text-gray-400"
                          }`}
                        >
                          {item.quantity ?? 0}
                        </span>
                        <span className="w-12 text-xs text-[var(--muted)]">
                          {t("remaining")}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <p className="text-center text-xs text-[var(--muted)]">{t("historyNote")}</p>
        </>
      )}
    </div>
  );
}
