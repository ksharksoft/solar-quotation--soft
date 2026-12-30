import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/api-response";

export async function GET() {
  try {
    const [total, missingSellingPrice, missingMrp, unverifiedMrp, inactive] = await Promise.all([
      prisma.masterPrice.count(),
      prisma.masterPrice.count({ where: { sellingPrice: null } }),
      prisma.masterPrice.count({ where: { onlineMrp: null } }),
      prisma.masterPrice.count({ where: { onlineMrp: { not: null }, verifiedDate: null } }),
      prisma.masterPrice.count({ where: { active: false } }),
    ]);
    return NextResponse.json({ data: { total, missingSellingPrice, missingMrp, unverifiedMrp, inactive } });
  } catch (error) { return apiError(error); }
}
