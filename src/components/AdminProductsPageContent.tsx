"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { PageShell } from "@/components/PageShell";
import { ProductManager } from "@/components/ProductManager";

export function AdminProductsPageContent() {
  const { t } = useLanguage();

  return (
    <PageShell title={t("manageProducts")} homeHref="/admin" narrow>
      <ProductManager />
    </PageShell>
  );
}
