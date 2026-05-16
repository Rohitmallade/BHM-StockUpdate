import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const storeId = searchParams.get("storeId");
  const productId = searchParams.get("productId");

  const where: any = {};
  
  if (startDate || endDate) {
    where.businessDate = {};
    if (startDate) where.businessDate.gte = startDate;
    if (endDate) where.businessDate.lte = endDate;
  }
  
  if (storeId) where.storeId = storeId;

  const submissions = await prisma.submission.findMany({
    where,
    include: {
      store: { select: { name: true, storeNo: true } },
      submittedBy: { select: { name: true } },
      items: {
        include: { product: { select: { name: true, category: true } } },
        where: productId ? { productId } : undefined,
      },
    },
    orderBy: { businessDate: "desc" },
  });

  // Filter out submissions with no items after product filter
  const filteredSubmissions = submissions.filter(s => s.items.length > 0);

  // Generate CSV
  const headers = [
    "Datum",
    "Filiale",
    "Filiale Nr.",
    "Produkt",
    "Kategorie",
    "Menge",
    "Eingereicht von",
    "Eingereicht am",
  ];

  const rows = filteredSubmissions.flatMap((submission) =>
    submission.items.map((item) => [
      submission.businessDate,
      submission.store.name,
      submission.store.storeNo,
      item.product.name,
      item.product.category,
      item.quantity.toString(),
      submission.submittedBy.name,
      submission.submittedAt.toISOString(),
    ])
  );

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
  ].join("\n");

  return new NextResponse(csvContent, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="stock-export-${startDate || "all"}-${endDate || "all"}.csv"`,
    },
  });
}
