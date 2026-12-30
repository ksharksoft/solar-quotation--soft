# K-Shark Integrated Neon Workspace — Setup

This version connects Master Price, Company Settings, New Quotation, Saved Quotations and Dashboard to the same Neon PostgreSQL database.

## 1. Keep your existing `.env`

Do not replace your real credentials with `.env.example`. Keep your rotated Neon URLs in the project-root `.env`:

- `DATABASE_URL`: Neon pooled URL (hostname contains `-pooler`)
- `DIRECT_URL`: Neon direct URL (hostname does not contain `-pooler`)

## 2. Install and update the database

Run in the project folder:

```powershell
npm install
npx prisma generate
npx prisma db push
npm run dev
```

`db push` adds the new `CompanySetting`, `Quotation`, and `QuotationSequence` tables alongside the existing MasterPrice tables. It does not intentionally delete the existing MasterPrice table.

## 3. What each area now does

- **Master Price Sheet:** reads/adds/edits/deletes records in Neon. Empty Neon means an empty list; sample prices are not loaded into the UI.
- **Company Settings:** stores company name, address, contact, GSTIN, email, bank details, terms, scope, quotation prefix and uploaded logo in the `CompanySetting` table. Logo upload accepts images up to 2 MB.
- **New Quotation:** only Residential and Commercial categories. Required materials are matched against active Master Price items. Save is disabled until every required line has a positive selling price. The API checks this again when saving.
- **Saved Quotations:** saved records, status changes, edits, duplicates and deletes use Neon.
- **Quotation numbering:** number is allocated atomically by PostgreSQL only when a new quotation is saved. The `QuotationSequence` table prevents duplicate numbers when two users save at nearly the same time. Deleted quotations do not cause old numbers to be reused.
- **Dashboard:** totals and counts are calculated from saved quotation records; the latest eight quotations are shown.

## 4. Master Price specification matching

The quotation engine currently matches these required specifications exactly:

- Solar panel: `<panel wattage> W` (example `540 W`)
- Inverter: `<capacity> kW` (example `5 kW`)
- DCDB: `<range> | <configuration>` (example `3–5 kW | 1 IN 1 OUT`)
- ACDB: `<range> | <configuration>` (example `3–5 kW | With changeover`)
- DC cable: `<cable size> | <unit>` (example `4 sq.mm | Lot`)
- AC cable: `<cable specification> | <unit>` (example `1C × 4 sq.mm | Lot`)
- Optional items: material name must match the quotation option name.

The quotation editor lists the exact missing item specifications above the form when saving is blocked.

## Important notes

- Do not upload `.env` or share Neon passwords.
- Company logo is currently stored as a data URL in PostgreSQL JSON. This is convenient for the initial deployment; object storage is preferable if you later upload large images or many logos.
- Saved quotation totals are stored in the quotation record so Dashboard/Saved Quotations totals do not change merely because a Master Price rate is later edited.
- Editing an old quotation recalculates it using current Master Price values and the server revalidates required prices.
