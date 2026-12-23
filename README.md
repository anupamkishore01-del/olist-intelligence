# OLIST INTELLIGENCE - E-commerce Delivery & Customer Retention Analytics
Full-stack analytics site on the Olist Brazilian e-commerce dataset (Next.js 15, TypeScript, Tailwind, Recharts, Supabase PostgreSQL, SQL views, Playwright).
Question: do late deliveries relate to poor reviews and fewer repeat purchases? Which states and sellers deliver worst?

## Key findings
Delivered orders only (96,470). These show association, not causation.
- **Late deliveries go with much lower reviews:** late orders average about 2.3 stars vs about 4.3 for on-time orders. Reviews fall steadily as delays grow (1-3 days late 3.3, 4-7 days 2.1, 8+ days 1.7).
- **6.77% of delivered orders arrive late** (93.2% on time).
- **Worst states for late delivery:** AL (21.4%), MA (17.4%), SE (15.2%). Best: AM (2.8%).
- **Only 3.0% of customers order again** (2+ delivered orders by customer_unique_id).
- **Top 20% of customers = 56.6% of revenue.**

## Interactive Power BI Dashboard

An interactive Power BI dashboard with 3 report pages, 23 visuals and 14 DAX measures.

- **Revenue & Delivery:** Monthly revenue trends, order volume and delivery performance.
- **Reviews & Delay:** On-time orders averaged 4.28 versus 2.26 for late orders in the dashboard dataset.
- **State Delivery Risk:** Interactive state filters and ranked late-delivery rates.

[Download Power BI Dashboard (.pbix)](powerbi/Olist_Delivery_Report.pbix)


[Excel analysis workbook (formula-driven summary and charts)](powerbi/Olist_Excel_Analysis.xlsx)

The separate PDF report was generated using Python, not Power BI.

## Business Recommendations

- Prioritise delivery reliability in AL (21.4%), MA (17.4%) and SE (15.2%).
- Investigate seller performance and delivery-date accuracy.
- Longer delivery delays are associated with lower customer ratings, not necessarily causation.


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

## Security notes
- **Database TLS is verified by default.** Supabase's pooler uses a certificate signed by Supabase's own CA, so set `DATABASE_SSL_CA` (PEM or base64-encoded PEM from Supabase > Project Settings > Database > SSL configuration). `DATABASE_SSL_INSECURE=true` disables verification and is for local development only.
- **Row Level Security:** `supabase/migrations/003_enable_rls.sql` enables deny-by-default RLS and revokes Data API (`anon`/`authenticated`) access. The app connects via `DATABASE_URL` (bypasses RLS), so nothing breaks. Apply it with `npm run db:migrate` or in the Supabase SQL editor.
- **Optional login:** set both `DASHBOARD_USER` and `DASHBOARD_PASSWORD` to require HTTP Basic Auth for all pages and CSV exports. Unset = public demo (fine for this public dataset; set them before using non-public data). CSV exports are rate-limited and export a hashed `seller_id_hash` instead of raw seller IDs.
- Never commit `.env` (`.gitignore` covers `.env*` except `.env.example`).
