-- 003_enable_rls.sql
-- Enable Row Level Security (deny-by-default) on all tables and remove
-- Data API (PostgREST) access for the anon/authenticated roles.
--
-- The Next.js app connects directly with DATABASE_URL as the postgres role,
-- which bypasses RLS, so the dashboard and scripts keep working. No
-- permissive policies are created: anon/authenticated get no access.
--
-- IMPORTANT: apply this in Supabase (SQL editor or `supabase db push`, or
-- re-run `npm run db:migrate`). Until it is applied, if the Data API is
-- enabled, these tables may be readable with the public anon key.

alter table public.customers enable row level security;
alter table public.geolocation enable row level security;
alter table public.sellers enable row level security;
alter table public.products enable row level security;
alter table public.product_category_name_translation enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_payments enable row level security;
alter table public.order_reviews enable row level security;

revoke all on public.customers from anon, authenticated;
revoke all on public.geolocation from anon, authenticated;
revoke all on public.sellers from anon, authenticated;
revoke all on public.products from anon, authenticated;
revoke all on public.product_category_name_translation from anon, authenticated;
revoke all on public.orders from anon, authenticated;
revoke all on public.order_items from anon, authenticated;
revoke all on public.order_payments from anon, authenticated;
revoke all on public.order_reviews from anon, authenticated;
revoke all on public.delivered_orders from anon, authenticated;
revoke all on public.latest_review from anon, authenticated;
revoke all on public.order_revenue from anon, authenticated;
revoke all on public.customer_metrics from anon, authenticated;

-- Also stop future objects in public from being auto-exposed to the Data API roles.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
