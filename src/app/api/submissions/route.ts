import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import { businessDateString } from "@/lib/dates";
import { activeProductFilter } from "@/lib/products";

export async function POST(request: Request) {
  let session;
  try {
    session = await requireStore();
  } catch {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }

  const body = await request.json();
  const items: { productId: string; quantity: number }[] = body.items ?? [];
  const businessDate = body.businessDate ?? businessDateString();

  if (!items.length) {
    return NextResponse.json({ error: "Keine Produktdaten" }, { status: 400 });
  }

  const activeIds = new Set(
    (
      await prisma.product.findMany({
        where: activeProductFilter,
        select: { id: true },
      })
    ).map((p) => p.id)
  );

  const validItems = items.filter(
    (item) => activeIds.has(item.productId) && item.quantity >= 0
  );

  if (!validItems.length) {
    return NextResponse.json({ error: "Keine gültigen Produkte" }, { status: 400 });
  }

  const submission = await prisma.submission.create({
    data: {
      storeId: session.storeId!,
      submittedById: session.id,
      businessDate,
      items: {
        create: validItems.map((item) => ({
          productId: item.productId,
          quantity: Math.max(0, Math.floor(item.quantity)),
        })),
      },
    },
    include: { items: true },
  });

  return NextResponse.json({ ok: true, id: submission.id });
}
