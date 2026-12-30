# K-Shark Solar Quotation – 13 Item Update

## Included changes
- Replaced the category-driven master price editor with a fixed 13-item price catalogue.
- Added pricing basis labels: per kW, per unit/pair and per metre.
- Added editable specification/brand choices to each master price record.
- Reworked the quotation editor around system capacity, brand/configuration selections and cable-length inputs.
- New quotations are blocked until all 13 active master-price records have a positive selling price.
- Saved quotation payloads now contain a `priceSnapshot` with the line description, specification, unit, quantity, rate, GST treatment and material reference.
- Editing a quotation reuses its saved rates. Current master-price changes do not rewrite existing quotation rates.
- Customer preview consolidates DC, AC and earthing cable values as Lot rows and hides the internal per-metre rate and length.
- Added the Prisma migration for the master-price `options` field.

## Database update
Run from the application root after updating the source:

```bash
npx prisma db push
npx prisma generate
```

The migration SQL is also available at:
`prisma/migrations/202612300001_add_master_options/migration.sql`

## Existing quotation note
Quotations created before this update did not store line-level rate snapshots in the supplied source. Their saved `grandTotal` remains stored, but the original line rates cannot be reconstructed reliably. When an old quotation is first saved after this update, the system can only snapshot the current master rates. New quotations created after this update retain their original line rates permanently.

## Existing master-price note
The new fixed catalogue uses the 13 exact item names in `lib/model.ts`. Old legacy master-price rows are not automatically converted into the new 13 rows because their units/specifications do not reliably map to the new per-kW/per-unit/per-metre model. Configure the 13 new master rates in Master Price Sheet.

## Validation limitation
The uploaded source archive did not include `package.json`, lockfile, `node_modules` or environment files. Therefore a full Next.js production build and Prisma client generation could not be performed from this archive. Source-level changes and database schema instructions are included; run the normal build in the complete project after applying the database update.
