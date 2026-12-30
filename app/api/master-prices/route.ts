import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/api-response";
import { masterPriceCreateSchema } from "@/lib/master-price-validation";
import { serializeMasterPrice } from "@/lib/master-price-serializers";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const search = params.get("search")?.trim();
    const category = params.get("category");
    const activeParam = params.get("active");
    const page = Math.max(1, Number(params.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(params.get("limit") || 50)));

    const where = {
      ...(category && category !== "All categories" ? { category } : {}),
      ...(activeParam === "true" ? { active: true } : activeParam === "false" ? { active: false } : {}),
      ...(search ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { specification: { contains: search, mode: "insensitive" as const } },
          { category: { contains: search, mode: "insensitive" as const } },
          { seller: { contains: search, mode: "insensitive" as const } },
        ],
      } : {}),
    };

    const [rows, total] = await prisma.$transaction([
      prisma.masterPrice.findMany({
        where,
        orderBy: [{ category: "asc" }, { name: "asc" }, { specification: "asc" }],
        skip: (page - 1) * limit,
        take: limit,
        include: { history: { orderBy: { changedAt: "desc" }, take: 10 } },
      }),
      prisma.masterPrice.count({ where }),
    ]);

    return NextResponse.json({
      data: rows.map(serializeMasterPrice),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const input = masterPriceCreateSchema.parse(await request.json());
    const row = await prisma.masterPrice.create({
      data: {
        name: input.name,
        category: input.category,
        specification: input.specification,
        unit: input.unit,
        sellingPrice: input.sellingPrice ?? null,
        gstPercent: input.gstPercent,
        gstInclusive: input.gstInclusive,
        active: input.active,
        onlineMrp: input.onlineMrp ?? null,
        mrpType: input.mrpType,
        seller: input.seller,
        sourceUrl: input.sourceUrl,
        verifiedDate: input.verifiedDate ? new Date(`${input.verifiedDate}T00:00:00.000Z`) : null,
        notes: input.notes,
        options: input.options,
      },
      include: { history: true },
    });
    return NextResponse.json({ data: serializeMasterPrice(row) }, { status: 201 });
  } catch (error) {
    if ((error as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "A material with this category, name and specification already exists." }, { status: 409 });
    }
    return apiError(error);
  }
}
