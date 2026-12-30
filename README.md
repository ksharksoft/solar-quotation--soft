# K-Shark On-Grid Solar Quotation — Next.js component conversion

## Run locally
1. Install Node.js 20 or later.
2. Extract this ZIP.
3. In the project folder run `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:3000`.

## Structure
- `components/AppShell.tsx` — app navigation and page composition
- `components/Dashboard.tsx` — dashboard summary and recent quotations
- `components/QuotationEditor.tsx` — customer/system configuration and live line calculation
- `components/SavedQuotations.tsx` — search, status, edit, duplicate and delete
- `components/MasterPriceSheet.tsx` — original 13-category catalogue, selling price and online MRP fields
- `components/CompanySettings.tsx` — company and default quotation settings
- `components/BackupRestore.tsx` — JSON backup and restore
- `lib/engine.ts` — reusable quotation calculations, line generation, defaults and data migration
- `lib/storage.ts` — browser LocalStorage persistence
- `lib/model.ts` — shared types and original catalogue constants

## Important migration notes
- The original LocalStorage key `kshark_solar_v1` is retained, and the existing saved data structure is migrated when loaded.
- The original 13 master categories, brand lists, configuration options, seeded catalogue structure, quote defaults, and GST-inclusive/exclusive calculation approach are carried into the reusable modules.
- Online MRP is stored as a reference and is not used to calculate quotation totals.
- The source HTML is included at `public/original-upload-reference.html` for reference.
- This is a frontend conversion stage. The original A4 document/PDF renderer, CSV bulk import/export, price-history confirmation workflow, full accessory selectors, and all original quote-document clauses still need to be ported and regression-tested before treating it as a production replacement. The current quotation preview is a calculation preview, not the original A4 print layout.
- LocalStorage remains device/browser-specific, matching the source app. Vercel hosting alone does not create cross-device syncing or a shared database.


## PostgreSQL backend
See [README-BACKEND.md](./README-BACKEND.md) for PostgreSQL setup, Prisma schema, API endpoint list, example requests and deployment notes. The master-price UI has not yet been switched from LocalStorage to these API endpoints.
