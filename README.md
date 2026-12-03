# OLIST INTELLIGENCE - E-commerce Delivery & Customer Retention Analytics
Full-stack analytics site on the Olist Brazilian e-commerce dataset (Next.js 14, TypeScript, Tailwind, Recharts, Supabase PostgreSQL, SQL views, Playwright).
Question: do late deliveries relate to poor reviews and fewer repeat purchases? Which states and sellers deliver worst?

## Pages
Overview, Delivery (date/state/seller filters, RANK seller table), Retention (cohort heatmap, RFM, top-20% revenue, frequency), SQL Analysis (7 documented queries), Data Management (table counts, nulls, connection status), Docs. CSV downloads at /api/export?r=states|sellers|rfm.

## Setup
1. `npm install`
2. Create a free project at supabase.com. Copy Project Settings > Database > Connection string (URI) into `.env` (copy `.env.example`) as `DATABASE_URL`. Never commit `.env`.
3. Download the dataset from https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce and put the 9 CSVs in `data/`.
4. `npm run db:migrate` (tables + views), `npm run db:import`, `npm run db:verify`.
5. `npm run dev` and open http://localhost:3000

## Testing
`npm run typecheck`, `npm run build`, and (needs DB loaded) `npx playwright install chromium` then `npm test`.

## Deploy
1. Push to GitHub (do not commit .env or the CSVs; .gitignore handles this).
2. On vercel.com: New Project > import the repo > Environment Variables: add `DATABASE_URL` > Deploy.
3. On Vercel use Supabase's **Session pooler** connection string (Vercel cannot use the IPv6-only direct host).

## Definitions
Revenue = sum(order_items.price), freight excluded. Delivered orders only. Delay = delivered date - estimated date; late if > 0. Repeat = 2+ delivered orders by customer_unique_id. Cohort = first delivered purchase month. Findings show association, not causation.
