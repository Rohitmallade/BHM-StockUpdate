"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { PageShell } from "@/components/PageShell";
import { StockEntryForm, type ProductRow } from "@/components/StockEntryForm";

type Submission = {
  id: string;
  submittedAt: Date;
  submittedBy: { name: string };
};

type Props = {
  storeName: string;
  businessDate: string;
  dateLabel: string;
  products: (ProductRow & { quantity?: number | null })[];
  todaySubmissions: Submission[];
};

export function StorePageContent({
  storeName,
  businessDate,
  dateLabel,
  products,
  todaySubmissions,
}: Props) {
  const { t, locale } = useLanguage();

  return (
    <PageShell title={t("dailyStock")} subtitle={storeName} badge={dateLabel} narrow>
      {todaySubmissions.length > 0 && (
        <div className="mb-6 rounded-xl border border-[var(--gold)]/40 bg-[var(--gold-pale)] px-4 py-3 text-sm text-[var(--navy)]">
          <p className="font-semibold">
            {t("alreadyReported", { count: todaySubmissions.length })}
          </p>
          <ul className="mt-2 space-y-1 opacity-80">
            {todaySubmissions.map((s) => (
              <li key={s.id}>
                {new Date(s.submittedAt).toLocaleTimeString(
                  locale === "de" ? "de-DE" : "en-GB"
                )}{" "}
                — {s.submittedBy.name}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs opacity-70">{t("resubmitNote")}</p>
        </div>
      )}
      <StockEntryForm
        products={products}
        businessDate={businessDate}
        dateLabel={dateLabel}
        initialQuantities={products.reduce((acc, p) => {
          if (p.quantity !== undefined) {
            acc[p.id] = p.quantity;
          }
          return acc;
        }, {} as Record<string, number | null>)}
      />
    </PageShell>
  );
}
