import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET() {
  try {
    const [company, count] = await Promise.all([prisma.companySetting.findUnique({ where: { id: "main" } }), prisma.quotation.count()]);
    const sequence = await prisma.quotationSequence.upsert({ where: { id: "main" }, create: { id: "main", lastNumber: count }, update: {} });
    const prefix = (company?.data as any)?.prefix || "KSK-26-";
    return NextResponse.json({ data: { quotationNo: `${prefix}${sequence.lastNumber + 1}` } });
  } catch { return NextResponse.json({ error: "Unable to generate next quotation number" }, { status: 500 }); }
}
