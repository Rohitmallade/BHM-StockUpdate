import { prisma } from "@/lib/db";
import { businessDateString } from "@/lib/dates";
import { activeProductFilter, activeProductOrder } from "@/lib/products";

export async function getAdminDashboardData(date?: string) {
  const businessDate = date ?? businessDateString();

  const [stores, products, submissions] = await Promise.all([
    prisma.store.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: activeProductFilter,
      orderBy: activeProductOrder,
    }),
    prisma.submission.findMany({
      where: { businessDate },
      include: {
        store: true,
        submittedBy: { select: { name: true, email: true } },
        items: { include: { product: true } },
      },
      orderBy: { submittedAt: "desc" },
    }),
  ]);

  const latestByStore = new Map<string, (typeof submissions)[0]>();
  for (const sub of submissions) {
    if (!latestByStore.has(sub.storeId)) {
      latestByStore.set(sub.storeId, sub);
    }
  }

  const reportedStoreIds = new Set(latestByStore.keys());
  const missingStores = stores.filter((s) => !reportedStoreIds.has(s.id));

  const productTotals = new Map<string, { name: string; category: string; total: number }>();
  for (const product of products) {
    productTotals.set(product.id, {
      name: product.name,
      category: product.category,
      total: 0,
    });
  }

  for (const sub of latestByStore.values()) {
    for (const item of sub.items) {
      const entry = productTotals.get(item.productId);
      if (entry) entry.total += item.quantity;
    }
  }

  const storeRows = stores.map((store) => {
    const sub = latestByStore.get(store.id);
    const itemMap = new Map(sub?.items.map((i) => [i.productId, i.quantity]) ?? []);
    const totalQty =
      sub?.items.reduce((sum, i) => sum + i.quantity, 0) ?? null;

    return {
      id: store.id,
      name: store.name,
      tour: store.tour,
      reported: Boolean(sub),
      submittedAt: sub?.submittedAt ?? null,
      submittedBy: sub?.submittedBy.name ?? null,
      totalQty,
      quantities: Object.fromEntries(
        products.map((p) => [p.id, itemMap.get(p.id) ?? null])
      ),
    };
  });

  return {
    businessDate,
    stores,
    products,
    submissions,
    missingStores,
    productTotals: Array.from(productTotals.values()).sort((a, b) =>
      b.total - a.total
    ),
    storeRows,
    reportedCount: reportedStoreIds.size,
    totalStores: stores.length,
  };
}
