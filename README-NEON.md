# Connect the Master Price backend to Neon

Neon is a hosted PostgreSQL provider. You do not need to install PostgreSQL locally.

## 1. Get both connection strings from Neon

1. Sign in to the Neon Console and open your project.
2. Select the database and branch you want the K-Shark application to use.
3. Open **Connect**.
4. Copy the connection string with **Pooled connection** enabled. This hostname normally contains `-pooler`. Use it as `DATABASE_URL`.
5. Copy the normal/direct connection string with pooling disabled. Use it as `DIRECT_URL`.
6. Keep `sslmode=require` in both connection strings. Do not share these strings publicly.

Example format only — replace the placeholders with the actual values shown by Neon:

```env
DATABASE_URL="postgresql://USER:PASSWORD@ep-example-pooler.region.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@ep-example.region.aws.neon.tech/neondb?sslmode=require"
```

Do not copy the example host or credentials. Use the exact strings from your Neon dashboard.

## 2. Local development

1. Extract the project.
2. Copy `.env.example` to `.env`.
3. Paste your actual Neon pooled URL into `DATABASE_URL`.
4. Paste your actual Neon direct URL into `DIRECT_URL`.
5. Run:

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

`prisma db push` creates/updates the `MasterPrice` and `MasterPriceHistory` tables in the Neon database selected by those URLs.

To inspect the tables:

```bash
npx prisma studio
```

## 3. Vercel deployment

In Vercel:

1. Open your project → **Settings** → **Environment Variables**.
2. Add `DATABASE_URL` with the Neon pooled connection string.
3. Add `DIRECT_URL` with the Neon direct connection string.
4. Enable the variables for Production, Preview and/or Development as appropriate.
5. Redeploy after saving the variables.

Never use a `NEXT_PUBLIC_` prefix for either database URL. These credentials must only be used by server-side code.

## 4. Prisma configuration

The Prisma datasource uses:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

- `DATABASE_URL`: pooled connection for the running Next.js API on Vercel.
- `DIRECT_URL`: direct connection used by Prisma CLI schema operations/migrations.

For production schema changes, use Prisma migrations from a trusted development/CI environment:

```bash
npx prisma migrate dev --name master_price_update
npx prisma migrate deploy
```

## 5. API endpoints remain the same

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/master-prices` | List, search, filter, paginate |
| POST | `/api/master-prices` | Add material |
| GET | `/api/master-prices/:id` | Get one material |
| PATCH | `/api/master-prices/:id` | Edit material |
| DELETE | `/api/master-prices/:id` | Delete material |
| GET | `/api/master-prices/categories` | Category counts |
| GET | `/api/master-prices/stats` | Master price counters |
| GET | `/api/master-prices/:id/history` | Selling-price history |
| POST | `/api/master-prices/bulk` | Bulk import/update |

The `MasterPrice` and `MasterPriceHistory` schema, validation and API routes are unchanged. Online MRP remains a reference field only; quotation prices must use the K-Shark selling price.

## Security reminder

The current backend starter does not yet include admin login/role authorization. Before publishing it, protect all write routes (`POST`, `PATCH`, `DELETE`, and bulk import) with server-side authentication and authorization. Do not rely on hiding buttons in the UI.

## Full quotation workspace database tables

The integrated workspace also stores:

- `CompanySetting`: company details, quotation prefix, terms, bank details and uploaded logo data.
- `Quotation`: saved quotation data, customer/category/date/status/capacity and calculated total.
- `QuotationSequence`: a database-backed counter used to assign the next quotation number only when a new quotation is saved.

After updating to this project version, run:

```bash
npx prisma generate
npx prisma db push
npm run dev
```

Master Price, Company Settings and Saved Quotations are loaded from Neon. The Dashboard is calculated from the saved quotation records. New quotations can only be saved when every required quotation line has an active Master Price record with a positive selling price. New quotation categories are Residential and Commercial. The Dashboard shows the latest eight saved quotations.

Company logo uploads are stored as an image data URL in the CompanySetting JSON record (maximum 2 MB). For a larger production deployment, move image files to object storage and store their URL instead.
