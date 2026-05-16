import { redirect } from "next/navigation";
import { requireStore } from "@/lib/auth";
import { getStoreDetailData } from "@/lib/admin-store-data";
import { StorePageContent } from "@/components/StorePageContent";
import { formatBusinessDate } from "@/lib/dates";

type Props = {
  searchParams: Promise<{ date?: string }>;
};

export default async function StorePage({ searchParams }: Props) {
  let session;

  try {
    session = await requireStore();
  } catch {
    redirect("/login");
  }

  if (!session?.storeId) redirect("/login");

  const params = await searchParams;
  const data = await getStoreDetailData(session.storeId, params.date);
  if (!data) redirect("/login");

  return (
    <StorePageContent
      storeName={data.store.name}
      businessDate={data.businessDate}
      dateLabel={formatBusinessDate(data.businessDate)}
      products={data.products}
      todaySubmissions={data.submissions}
    />
  );
}
