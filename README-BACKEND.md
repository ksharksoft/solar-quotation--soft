# Master Price Sheet — PostgreSQL backend

This adds a database/API layer for the Master Price Sheet only. The quotation editor and saved quotations are not migrated to PostgreSQL in this stage.

## 1. Database table design

Prisma creates two PostgreSQL tables:

- `MasterPrice`: one row per material, with category, name, specification, unit, K-Shark selling price, GST percentage and inclusive/exclusive flag, active status, online MRP, MRP source type, seller, source URL, verified date, notes, created and updated timestamps.
- `MasterPriceHistory`: stores the old and new K-Shark selling price whenever the selling price changes. It is linked to the material and is deleted if the material is deleted.

A unique constraint prevents duplicate rows with the same category + material name + specification.

**Important:** online MRP is reference-only. The API never uses it to calculate quotation prices.

## 2. Configure PostgreSQL

Create a PostgreSQL database, for example `kshark_solar`.

Copy `.env.example` to `.env` and set your database connection:

```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@HOST:5432/kshark_solar?schema=public"
```

For hosted deployment, use your provider's PostgreSQL connection string in Vercel Project → Settings → Environment Variables. Use a pooled connection URL if your provider supplies one for serverless applications, and a direct URL for Prisma migrations if the provider requires separate URLs.

## 3. Install and create tables

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Open Prisma Studio to view/edit the database:

```bash
npx prisma studio
```

For production schema changes, prefer migrations:

```bash
npx prisma migrate dev --name create_master_price_tables
npx prisma migrate deploy
```

## 4. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/master-prices` | List, search, category filter, active filter and pagination |
| POST | `/api/master-prices` | Add material |
| GET | `/api/master-prices/:id` | Get one material with recent history |
| PATCH | `/api/master-prices/:id` | Edit selected fields |
| DELETE | `/api/master-prices/:id` | Permanently delete material |
| GET | `/api/master-prices/categories` | Original category list and counts |
| GET | `/api/master-prices/stats` | Dashboard counters |
| GET | `/api/master-prices/:id/history` | Selling-price history |
| POST | `/api/master-prices/bulk` | Bulk import/upsert up to 500 materials |

### Query examples

```text
GET /api/master-prices?page=1&limit=50
GET /api/master-prices?category=Solar%20Panels
GET /api/master-prices?search=UTL
GET /api/master-prices?active=true
GET /api/master-prices?category=ACDB&search=3-5
```

### Add material example

```json
{
  "name": "Solar Panel",
  "category": "Solar Panels",
  "specification": "590 W",
  "unit": "No",
  "sellingPrice": 22300,
  "gstPercent": 5,
  "gstInclusive": true,
  "active": true,
  "onlineMrp": 24999,
  "mrpType": "Marketplace selling price",
  "seller": "Example seller",
  "sourceUrl": "https://example.com/product",
  "verifiedDate": "2026-12-26",
  "notes": "Reference only"
}
```

### Edit selling price example

```json
{ "sellingPrice": 22900 }
```

A price-history row is automatically inserted when the K-Shark selling price changes.

### Delete example

```text
DELETE /api/master-prices/cm...id
```

Deletion is permanent. Saved quotation records are not connected to this database yet, so this API cannot update or warn existing quotation records automatically. Consider a soft-delete policy or quotation-item foreign-key design before migrating saved quotations.

## 5. Frontend integration

`lib/master-price-api.ts` contains typed fetch helpers:

```ts
import { masterPriceApi } from "@/lib/master-price-api";

const result = await masterPriceApi.list({ category: "Solar Panels", page: 1, limit: 50 });
const created = await masterPriceApi.create(material);
const updated = await masterPriceApi.update(id, { price: 22900 });
await masterPriceApi.remove(id);
```

The current Master Price Sheet screen still uses LocalStorage until its UI is switched to these API helpers. Do not use both LocalStorage and PostgreSQL as simultaneous sources of truth.

## 6. Before production

The routes in this starter do not yet include user authentication/role authorization or rate limiting. Do not expose write access publicly. Before putting the app into real business use, add authenticated admin access (for example, NextAuth/Auth.js or an equivalent session-based system) and authorize POST/PATCH/DELETE/bulk routes. Never put a database password or server API secret in a `NEXT_PUBLIC_` environment variable.

The API uses validation, parameterized Prisma queries, duplicate detection, pagination, and structured errors. It does not automatically fetch live online MRP values; those remain manually entered reference data, consistent with the original app's workflow.
\n\n## Using Neon instead of local PostgreSQL\nSee [README-NEON.md](./README-NEON.md). Configure both `DATABASE_URL` (Neon pooled) and `DIRECT_URL` (Neon direct) in `.env` locally and in Vercel Environment Variables.\n