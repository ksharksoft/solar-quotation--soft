import type { MasterPrice, MasterPriceHistory } from "@prisma/client";

export function serializeHistory(row: MasterPriceHistory) {
  return {
    id: row.id,
    previousPrice: row.previousPrice === null ? null : Number(row.previousPrice),
    newPrice: row.newPrice === null ? null : Number(row.newPrice),
    changedAt: row.changedAt.toISOString(),
    note: row.note,
  };
}

export function serializeMasterPrice(row: MasterPrice & { history?: MasterPriceHistory[] }) {
  return {
    id: row.id,
    name: row.name,
    cat: row.category,
    spec: row.specification,
    unit: row.unit,
    price: row.sellingPrice === null ? "" : Number(row.sellingPrice),
    gst: Number(row.gstPercent),
    incl: row.gstInclusive,
    active: row.active,
    mrp: row.onlineMrp === null ? "" : Number(row.onlineMrp),
    mrpType: row.mrpType,
    seller: row.seller,
    url: row.sourceUrl,
    verified: row.verifiedDate ? row.verifiedDate.toISOString().slice(0, 10) : "",
    notes: row.notes,
    options: row.options ?? [],
    updated: row.updatedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    hist: row.history?.map(serializeHistory) ?? [],
  };
}
