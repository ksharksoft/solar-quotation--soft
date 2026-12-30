import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/api-response";
import { serializeHistory } from "@/lib/master-price-serializers";

type Context = { params: Promise<{ id: string }> };
export async function GET(_request: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const exists = await prisma.masterPrice.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return NextResponse.json({ error: "Material not found" }, { status: 404 });
    const history = await prisma.masterPriceHistory.findMany({ where: { masterPriceId: id }, orderBy: { changedAt: "desc" } });
    return NextResponse.json({ data: history.map(serializeHistory) });
  } catch (error) { return apiError(error); }
}
