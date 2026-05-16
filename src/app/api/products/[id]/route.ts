import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

type RouteParams = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const product = await prisma.product.update({
    where: { id },
    data: { isActive: false },
  });

  return NextResponse.json({ product });
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const body = await request.json();

  if (typeof body.isActive !== "boolean") {
    return NextResponse.json(
      { error: "Ungültiger Produktstatus" },
      { status: 400 }
    );
  }

  const product = await prisma.product.update({
    where: { id },
    data: { isActive: body.isActive },
  });

  return NextResponse.json({ product });
}
