import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getStoreDetailData } from "@/lib/admin-store-data";
import { StorePageContent } from "@/components/StorePageContent";
import { formatBusinessDate } from "@/lib/dates";

type Props = {
  params: Promise<{ storeId: string }>;
  searchParams: Promise<{ date?: string }>;
};

export default async function StoreAdminPage({ params, searchParams }: Props) {
  try {
    await requireAdmin();
  } catch {
    redirect("/login");
  }

  const { storeId } = await params;
  const searchParamsResolved = await searchParams;
  const data = await getStoreDetailData(storeId, searchParamsResolved.date);
  if (!data) redirect("/admin");

  const productsWithQuantities = data.products.map((p) => ({
    ...p,
    quantity: data.grouped
      .flatMap(([_, items]) => items)
      .find((i) => i.id === p.id)?.quantity ?? null,
  }));

  return (
    <StorePageContent
      storeName={data.store.name}
      businessDate={data.businessDate}
      dateLabel={formatBusinessDate(data.businessDate)}
      products={productsWithQuantities}
      todaySubmissions={data.submissions}
    />
  );
}
