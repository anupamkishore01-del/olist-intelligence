const S = ({ t, children }: { t: string; children: React.ReactNode }) => (<section className="rounded-xl border border-line bg-panel p-4"><h2 className="mb-2 font-medium text-teal">{t}</h2><div className="space-y-2 text-sm text-slate-300">{children}</div></section>);
export default function Docs() {
  return (
    <div className="max-w-4xl space-y-4"><h1 className="text-xl font-semibold">Project documentation</h1>
      <S t="Overview and business problem"><p>OLIST INTELLIGENCE analyses ~100,000 orders from the Olist Brazilian e-commerce dataset. Question: do late deliveries go with poor reviews and fewer repeat purchases, and which states and sellers deliver worst?</p></S>
      <S t="Dataset and schema"><p>Nine Kaggle CSV files loaded into PostgreSQL: customers, geolocation (deduplicated to one row per zip prefix), order_items, order_payments, order_reviews, orders, products, sellers, product_category_name_translation. See supabase/migrations/001_schema.sql for keys and indexes.</p></S>
      <S t="Methodology and KPI definitions"><ul className="list-disc pl-5">
        <li>Revenue = sum of order_items.price (freight excluded). Delivery and retention use delivered orders only.</li>
        <li>Delay = delivered date minus estimated date (dates). On-time if 0 or less. Buckets: on-time, 1-3, 4-7, 8+ days late.</li>
        <li>Repeat customer = 2+ delivered orders by customer_unique_id. Cohort = month of first delivered purchase.</li>
        <li>Reviews: latest review per order. Items, payments and reviews are aggregated before joining to avoid double counting.</li></ul></S>
      <S t="Key findings (computed from the Olist CSVs; the pages recompute them live)"><ul className="list-disc pl-5">
        <li>Late orders averaged a 2.27 review score vs 4.29 for on-time orders. 6.77% of delivered orders were late, by 10.6 days on average.</li>
        <li>Average review falls with delay: 3.29 (1-3 days), 2.10 (4-7 days), 1.70 (8+ days).</li>
        <li>Repeat-purchase rate is 3.0%. The top 20% of customers produce 56.6% of revenue.</li>
        <li>Highest late % (states with 100+ orders): AL, MA, SE.</li></ul></S>
      <S t="Limitations"><ul className="list-disc pl-5"><li>Associations only; this does not show delays cause bad reviews or lost customers.</li>
        <li>Data covers 2016-2018 only. Customers are identified by customer_unique_id, so one person with several accounts is not detectable. Low repeat rate limits cohort sizes.</li></ul></S>
      <S t="Technologies"><p>Next.js 14 (App Router), React, TypeScript, Tailwind CSS, Recharts, PostgreSQL on Supabase, SQL views, Playwright, GitHub, Vercel.</p></S>
    </div>
  );
}
