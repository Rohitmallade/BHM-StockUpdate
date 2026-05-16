"use client";

import { Suspense } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PageShell } from "@/components/PageShell";
import { AdminDashboard } from "@/components/AdminDashboard";
import { DataExport } from "@/components/DataExport";
import { formatBusinessDate } from "@/lib/dates";

type Props = {
  businessDate: string;
  storeRows: Parameters<typeof AdminDashboard>[0]["storeRows"];
  products: Parameters<typeof AdminDashboard>[0]["products"];
  productTotals: Parameters<typeof AdminDashboard>[0]["productTotals"];
  missingStores: Parameters<typeof AdminDashboard>[0]["missingStores"];
  reportedCount: number;
  totalStores: number;
  stores: { id: string; name: string }[];
};

export function AdminPageContent(props: Props) {
  const { t } = useLanguage();

  return (
    <PageShell
      title={t("hqDashboard")}
      subtitle={`${t("liveOverview")} · ${formatBusinessDate(props.businessDate)}`}
      badge={t("reportedBadge", {
        reported: props.reportedCount,
        total: props.totalStores,
      })}
      homeHref="/admin"
      showProductsLink
    >
      <DataExport stores={props.stores} products={props.products} />
      <Suspense fallback={<p className="text-sm text-[var(--muted)]">…</p>}>
        <AdminDashboard {...props} />
      </Suspense>
    </PageShell>
  );
}
