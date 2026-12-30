import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { apiError } from "@/lib/api-response";
import { masterPriceUpdateSchema } from "@/lib/master-price-validation";
import { serializeMasterPrice } from "@/lib/master-price-serializers";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const row = await prisma.masterPrice.findUnique({
      where: { id },
      include: { history: { orderBy: { changedAt: "desc" } } },
    });
    if (!row) return NextResponse.json({ error: "Material not found" }, { status: 404 });
    return NextResponse.json({ data: serializeMasterPrice(row) });
  } catch (error) { return apiError(error); }
}

export async function PATCH(request: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const input = masterPriceUpdateSchema.parse(await request.json());
    const existing = await prisma.masterPrice.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Material not found" }, { status: 404 });

    const data: Prisma.MasterPriceUpdateInput = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.category !== undefined) data.category = input.category;
    if (input.specification !== undefined) data.specification = input.specification;
    if (input.unit !== undefined) data.unit = input.unit;
    if (input.sellingPrice !== undefined) data.sellingPrice = input.sellingPrice;
    if (input.gstPercent !== undefined) data.gstPercent = input.gstPercent;
    if (input.gstInclusive !== undefined) data.gstInclusive = input.gstInclusive;
    if (input.active !== undefined) data.active = input.active;
    if (input.onlineMrp !== undefined) data.onlineMrp = input.onlineMrp;
    if (input.mrpType !== undefined) data.mrpType = input.mrpType;
    if (input.seller !== undefined) data.seller = input.seller;
    if (input.sourceUrl !== undefined) data.sourceUrl = input.sourceUrl;
    if (input.verifiedDate !== undefined) data.verifiedDate = input.verifiedDate ? new Date(`${input.verifiedDate}T00:00:00.000Z`) : null;
    if (input.notes !== undefined) data.notes = input.notes;
    if (input.options !== undefined) data.options = input.options;

    const newPrice = input.sellingPrice === undefined ? existing.sellingPrice : input.sellingPrice;
    const priceChanged = input.sellingPrice !== undefined &&
      (existing.sellingPrice === null ? newPrice !== null : newPrice === null || Number(existing.sellingPrice) !== Number(newPrice));

    const row = await prisma.$transaction(async tx => {
      if (priceChanged) {
        await tx.masterPriceHistory.create({
          data: {
            masterPriceId: id,
            previousPrice: existing.sellingPrice,
            newPrice: newPrice as number | null,
            note: "Selling price updated",
          },
        });
      }
      return tx.masterPrice.update({
        where: { id },
        data,
        include: { history: { orderBy: { changedAt: "desc" }, take: 50 } },
      });
    });
    return NextResponse.json({ data: serializeMasterPrice(row) });
  } catch (error) {
    if ((error as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "A material with this category, name and specification already exists." }, { status: 409 });
    }
    return apiError(error);
  }
}

export async function DELETE(_request: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const existing = await prisma.masterPrice.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: "Material not found" }, { status: 404 });
    await prisma.masterPrice.delete({ where: { id } });
    return NextResponse.json({ success: true, id });
  } catch (error) { return apiError(error); }
}
