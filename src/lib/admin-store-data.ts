import { prisma } from "@/lib/db";
import { businessDateString } from "@/lib/dates";
import { activeProductFilter, activeProductOrder } from "@/lib/products";

export async function getStoreDetailData(storeId: string, date?: string) {
  const businessDate = date ?? businessDateString();

  const store = await prisma.store.findUnique({ where: { id: storeId } });
  if (!store) return null;

  const products = await prisma.product.findMany({
    where: activeProductFilter,
    orderBy: activeProductOrder,
  });

  const submissions = await prisma.submission.findMany({
    where: { storeId, businessDate },
    include: {
      submittedBy: { select: { name: true } },
      items: { include: { product: true } },
    },
    orderBy: { submittedAt: "desc" },
  });

  const latest = submissions[0] ?? null;
  const itemMap = new Map(latest?.items.map((i) => [i.productId, i.quantity]) ?? []);

  const grouped = products.reduce(
    (acc, product) => {
      const list = acc.get(product.category) ?? [];
      list.push({
        id: product.id,
        name: product.name,
        category: product.category,
        quantity: itemMap.get(product.id) ?? null,
      });
      acc.set(product.category, list);
      return acc;
    },
    new Map<
      string,
      { id: string; name: string; category: string; quantity: number | null }[]
    >()
  );

  const totalQty =
    latest?.items.reduce((sum, i) => sum + i.quantity, 0) ?? null;

  return {
    store,
    businessDate,
    reported: Boolean(latest),
    latest,
    submissions,
    grouped: Array.from(grouped.entries()),
    totalQty,
    products,
  };
}
