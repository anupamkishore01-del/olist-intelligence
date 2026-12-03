import { q } from "@/lib/db";
export const dynamic = "force-dynamic";
const R: Record<string, string> = {
  states: `select customer_state, count(*)::int orders, round(100.0*avg(is_late::int),1)::float late_pct, round(avg(delay_days) filter (where is_late),1)::float avg_delay_days from delivered_orders group by 1 having count(*)>=20 order by 3 desc`,
  sellers: `select i.seller_id, count(distinct d.order_id)::int orders, round(100.0*count(distinct d.order_id) filter (where d.is_late)/count(distinct d.order_id),1)::float late_pct from delivered_orders d join order_items i using(order_id) group by 1 having count(distinct d.order_id)>=30 order by 3 desc limit 100`,
  rfm: `with s as (select m.revenue, ntile(5) over (order by m.last_purchase) r, case when m.orders>=3 then 5 when m.orders=2 then 3 else 1 end f, ntile(5) over (order by m.revenue) mo from customer_metrics m)
    select case when r>=4 and f>=3 then 'Champions' when r<=2 and (f>=3 or mo>=4) then 'At Risk' when f>=3 then 'Loyal Customers' when r>=3 then 'Potential Loyalists' else 'Lost Customers' end segment, count(*)::int customers, round(sum(revenue)::numeric,0)::float revenue from s group by 1 order by 3 desc`,
};
export async function GET(req: Request) {
  const r = new URL(req.url).searchParams.get("r") ?? "";
  if (!R[r]) return new Response("Unknown report", { status: 400 });
  try {
    const rows = await q(R[r]);
    const cols = rows.length ? Object.keys(rows[0]) : [];
    const esc = (v: any) => (v == null ? "" : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
    const csv = [cols.join(","), ...rows.map((x) => cols.map((c) => esc(x[c])).join(","))].join("\n");
    return new Response(csv, { headers: { "content-type": "text/csv", "content-disposition": `attachment; filename=${r}.csv` } });
  } catch (e: any) { return new Response(e.message, { status: 500 }); }
}
