import { z } from "zod";
import { CATS, MASTER_PRICE_TYPES } from "./model";

const optionalMoney = z.union([
  z.number().finite().nonnegative(),
  z.string().trim().regex(/^\d+(\.\d{1,2})?$/).transform(Number),
  z.literal("").transform(() => null),
  z.null(),
]).optional();

const optionalDate = z.union([
  z.string().date(),
  z.literal(""),
  z.null(),
]).optional();

export const masterPriceCreateSchema = z.object({
  name: z.string().trim().min(1).max(180),
  category: z.enum(CATS),
  specification: z.string().trim().min(1).max(240),
  unit: z.string().trim().min(1).max(40),
  sellingPrice: optionalMoney,
  gstPercent: z.coerce.number().min(0).max(100).default(18),
  gstInclusive: z.boolean().default(true),
  active: z.boolean().default(true),
  onlineMrp: optionalMoney,
  mrpType: z.enum(MASTER_PRICE_TYPES).default("Marketplace selling price"),
  seller: z.string().max(180).default(""),
  sourceUrl: z.union([z.string().url(), z.literal("")]).default(""),
  verifiedDate: optionalDate,
  notes: z.string().max(2000).default(""),
  options: z.array(z.string().trim().min(1).max(180)).max(40).default([]),
});

export const masterPriceUpdateSchema = masterPriceCreateSchema.partial().refine(
  value => Object.keys(value).length > 0,
  "At least one field is required."
);

export const bulkMasterPriceSchema = z.object({
  items: z.array(masterPriceCreateSchema).min(1).max(500),
});

export type MasterPriceInput = z.infer<typeof masterPriceCreateSchema>;
