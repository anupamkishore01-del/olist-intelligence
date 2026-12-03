# OLIST INTELLIGENCE - Progress
Stack: Next.js (App Router, TS, Tailwind, shadcn/ui, Recharts), Supabase Postgres, Vercel, Playwright.
Rule: one phase per session; update this file at the end of each phase; no fake numbers (empty states if DB empty).

## Data rules (do not change)
- Revenue = SUM(order_items.price); freight separate. Delivery/retention use status='delivered' only.
- Delay = delivered_customer_date - estimated_delivery_date (date level); on-time if <= 0. Buckets: on-time, 1-3, 4-7, 8+ days late.
- Retention uses customer_unique_id, never customer_id. Repeat = 2+ distinct delivered orders. Cohort = first delivered purchase month.
- Aggregate items, payments, reviews in separate CTEs/views BEFORE joining (avoid fan-out double counting).
- order_reviews: review_id not unique; composite PK; latest review per order (view latest_review).
- geolocation deduped to one row per zip prefix; no FK on it.
- Show associations only, never causation.

## Verified numbers (from real CSVs, delivered orders)
Review score late 2.27 vs on-time 4.29; late share 6.77%; repeat rate 3.0%; top-20% customers = 56.62% of revenue; worst states AL, MA, SE.
Delay buckets avg review: on-time 4.29, 1-3d 3.29, 4-7d 2.10, 8+d 1.70.

## Phase status
- [x] Phase 1: schema, import + verify scripts.
- [x] Phase 2: supabase/migrations/002_views.sql (delivered_orders, latest_review, order_revenue, customer_metrics) + sql/analysis.sql (7 queries: join, CTE, RANK, LAG, cohort, RFM, top-20%). Tested on real data via DuckDB. Run: npm run db:migrate
- [x] Phase 3: Next.js 14 app: Overview (6 KPIs, 4 charts) + Delivery (date/state/seller filters, buckets, worst states, RANK sellers) read from the views. Build passes. Run: npm install; npm run dev
- [x] Phase 4-6: Retention, SQL, Data, Docs pages, CSV export, Playwright tests (written, not run), README. Next: run locally, push to GitHub, deploy on Vercel.
