import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { activeProductFilter, activeProductOrder } from "@/lib/products";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const all = url.searchParams.get("all");

  const products = await prisma.product.findMany({
    where: all === "1" ? undefined : activeProductFilter,
    orderBy: activeProductOrder,
  });

  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = String(body.name ?? "").trim();
  const category = String(body.category ?? "").trim();

  if (!name || !category) {
    return NextResponse.json(
      { error: "Name und Kategorie sind erforderlich" },
      { status: 400 }
    );
  }

  const sortOrder = (await prisma.product.count()) + 1;
  const product = await prisma.product.create({
    data: {
      name,
      category,
      sortOrder,
      isActive: true,
    },
  });

  return NextResponse.json({ product });
}
