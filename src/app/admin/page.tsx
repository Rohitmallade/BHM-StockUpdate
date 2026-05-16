import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getAdminDashboardData } from "@/lib/admin-data";
import { AdminPageContent } from "@/components/AdminPageContent";

type Props = {
  searchParams: Promise<{ date?: string; tab?: string }>;
};

export default async function AdminPage({ searchParams }: Props) {
  try {
    await requireAdmin();
  } catch {
    redirect("/login");
  }

  const params = await searchParams;
  const data = await getAdminDashboardData(params.date);

  return (
    <AdminPageContent
      businessDate={data.businessDate}
      storeRows={data.storeRows.map((r) => ({
        ...r,
        submittedAt: r.submittedAt?.toISOString() ?? null,
      }))}
      products={data.products}
      productTotals={data.productTotals}
      missingStores={data.missingStores}
      reportedCount={data.reportedCount}
      totalStores={data.totalStores}
      stores={data.stores}
    />
  );
}
