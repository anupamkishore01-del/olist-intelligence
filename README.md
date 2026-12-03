# OLIST INTELLIGENCE - E-commerce Delivery & Customer Retention Analytics
Full-stack analytics site on the Olist Brazilian e-commerce dataset (Next.js 14, TypeScript, Tailwind, Recharts, Supabase PostgreSQL, SQL views, Playwright).
Question: do late deliveries relate to poor reviews and fewer repeat purchases? Which states and sellers deliver worst?

## Key findings
Delivered orders only (96,470). These show association, not causation.
- **Late deliveries go with much lower reviews:** late orders average about 2.3 stars vs about 4.3 for on-time orders. Reviews fall steadily as delays grow (1-3 days late 3.3, 4-7 days 2.1, 8+ days 1.7).
- **6.77% of delivered orders arrive late** (93.2% on time).
- **Worst states for late delivery:** AL (21.4%), MA (17.4%), SE (15.2%). Best: AM (2.8%).
- **Only 3.0% of customers order again** (2+ delivered orders by customer_unique_id).
- **Top 20% of customers = 56.6% of revenue.**

## BI report (Power BI)
`powerbi/` has a 3-page report: revenue trend, on-time rate, review score by delay, and late rate by state.
- `powerbi/report/Olist_Delivery_Report.pdf` and `powerbi/screenshots/page1-3.png`
- `powerbi/data/*.csv` are the small tables the Power BI report reads
- `powerbi/BUILD_IN_POWER_BI.md` is the step-by-step guide to rebuild it in Power BI Desktop and save the `.pbix` into `powerbi/report/`
- `python3 powerbi/build_report.py <folder-with-the-CSVs>` regenerates the PDF, screenshots and CSVs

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
