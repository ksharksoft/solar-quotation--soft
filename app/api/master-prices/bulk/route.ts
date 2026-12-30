import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/api-response";
import { bulkMasterPriceSchema } from "@/lib/master-price-validation";

export const runtime = "nodejs";

// CSV import UI can parse CSV in the browser and POST normalized rows here.
export async function POST(request: NextRequest) {
  try {
    const { items } = bulkMasterPriceSchema.parse(await request.json());
    const result = await prisma.$transaction(async tx => {
      let created = 0, updated = 0;
      for (const item of items) {
        const key = { category_name_specification: {
          category: item.category, name: item.name, specification: item.specification,
        }};
        const existing = await tx.masterPrice.findUnique({ where: key });
        const values = {
          name: item.name, category: item.category, specification: item.specification, unit: item.unit,
          sellingPrice: item.sellingPrice ?? null, gstPercent: item.gstPercent, gstInclusive: item.gstInclusive,
          active: item.active, onlineMrp: item.onlineMrp ?? null, mrpType: item.mrpType,
          seller: item.seller, sourceUrl: item.sourceUrl,
          verifiedDate: item.verifiedDate ? new Date(`${item.verifiedDate}T00:00:00.000Z`) : null,
          notes: item.notes, options: item.options,
        };
        if (existing) {
          await tx.masterPrice.update({ where: { id: existing.id }, data: values });
          updated++;
        } else {
          await tx.masterPrice.create({ data: values });
          created++;
        }
      }
      return { created, updated, received: items.length };
    });
    return NextResponse.json({ data: result });
  } catch (error) { return apiError(error); }
}
