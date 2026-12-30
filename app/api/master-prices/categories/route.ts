import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CATS } from "@/lib/model";
import { apiError } from "@/lib/api-response";

export async function GET() {
  try {
    const counts = await prisma.masterPrice.groupBy({
      by: ["category"],
      _count: { _all: true },
    });
    const countMap = new Map(counts.map(x => [x.category, x._count._all]));
    return NextResponse.json({
      data: CATS.map(name => ({ name, count: countMap.get(name) ?? 0 })),
    });
  } catch (error) { return apiError(error); }
}
