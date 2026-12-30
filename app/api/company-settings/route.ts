import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { DEFAULT_COMPANY } from "@/lib/model";

export const runtime = "nodejs";
const DEFAULT_DATA = { ...DEFAULT_COMPANY, name: "K SHARK POWER TECHNOLOGIES", addr: "786, Tenkasi to Madurai Main Road, Kuthukalvalsai, Tenkasi – 627811", phone: "8778520064 / 8754209841 / 7094488801", gstin: "", email: "", logo: "", bank: "", prefix: "KSK-26-", days: 7, terms: "50% Advance Payment.", scope: "" };

export async function GET() {
  try {
    const row = await prisma.companySetting.findUnique({ where: { id: "main" } });
    return NextResponse.json({ data: row?.data ?? DEFAULT_DATA });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to load company settings" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const input = await request.json();
    if (!input || typeof input !== "object") return NextResponse.json({ error: "Invalid company settings" }, { status: 400 });
    if (typeof input.logo === "string" && input.logo.length > 3_000_000) return NextResponse.json({ error: "Logo is too large. Please upload an image under 2 MB." }, { status: 413 });
    const { seq: _ignoredSequence, ...cleanInput } = input as Record<string, unknown> & { seq?: unknown };
    const data = { ...DEFAULT_DATA, ...cleanInput };
    const row = await prisma.companySetting.upsert({ where: { id: "main" }, create: { id: "main", data: data as Prisma.InputJsonValue }, update: { data: data as Prisma.InputJsonValue } });
    return NextResponse.json({ data: row.data });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to save company settings" }, { status: 500 });
  }
}
