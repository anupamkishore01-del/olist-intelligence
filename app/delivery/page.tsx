import { q } from "@/lib/db";
import { BarC } from "@/components/Charts";
import { Kpi, Card, ErrorBox, Empty, n } from "@/components/ui";
export const dynamic = "force-dynamic";
type SP = { from?: string; to?: string; state?: string; seller?: string };
export default async function Delivery({ searchParams }: { searchParams: Promise<SP> }) {
  const { from, to, state, seller } = await searchParams;
  const p: any[] = []; const c = ["true"];
  if (from) { p.push(from); c.push(`d.purchased_at >= $${p.length}::date`); }
  if (to) { p.push(to); c.push(`d.purchased_at < ($${p.length}::date + 1)`); }
  if (state) { p.push(state); c.push(`d.customer_state = $${p.length}`); }
  if (seller) { p.push(seller); c.push(`exists (select 1 from order_items si where si.order_id = d.order_id and si.seller_id = $${p.length})`); }
  const W = c.join(" and ");
  try {
    const states = await q(`select distinct customer_state s from customers order by 1`);
    const [k] = await q(`select count(*)::int orders, (100*avg(d.is_late::int))::float late_pct,
      (avg(d.delay_days) filter (where d.is_late))::float avg_delay,
      (avg(r.review_score) filter (where d.is_late))::float late_score,
      (avg(r.review_score) filter (where not d.is_late))::float ontime_score
      from delivered_orders d left join latest_review r using(order_id) where ${W}`, p);
    const buckets = await q(`select d.delay_bucket b, count(*)::int orders, avg(r.review_score)::float avg_review from delivered_orders d left join latest_review r using(order_id) where ${W} group by 1 order by min(case d.delay_bucket when 'on_time' then 0 when '1-3 days late' then 1 when '4-7 days late' then 2 else 3 end)`, p);
    const worst = await q(`select d.customer_state st, count(*)::int orders, (100*avg(d.is_late::int))::float late_pct from delivered_orders d where ${W} group by 1 having count(*)>=20 order by 3 desc limit 10`, p);
    const sellers = await q(`select * from (select seller_id, orders, late_pct, rank() over (order by late_pct desc) rk from (
      select i.seller_id, count(distinct d.order_id)::int orders, (100.0*count(distinct d.order_id) filter (where d.is_late)/count(distinct d.order_id))::float late_pct
      from delivered_orders d join order_items i using(order_id) where ${W} group by i.seller_id having count(distinct d.order_id)>=10) s) t where rk<=15 order by rk`, p);
    const inp = "rounded border border-line bg-navy px-2 py-1 text-sm";
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold">Delivery performance</h1>
        <form className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-panel p-4">
          <label className="text-xs text-slate-400">From<input type="date" name="from" defaultValue={from} className={inp + " block"} /></label>
          <label className="text-xs text-slate-400">To<input type="date" name="to" defaultValue={to} className={inp + " block"} /></label>
          <label className="text-xs text-slate-400">State<select name="state" defaultValue={state ?? ""} className={inp + " block"}><option value="">All</option>{states.map((s) => <option key={s.s}>{s.s}</option>)}</select></label>
          <label className="text-xs text-slate-400">Seller ID<input name="seller" defaultValue={seller} placeholder="seller_id" className={inp + " block w-64"} /></label>
          <button className="rounded bg-blue px-4 py-1.5 text-sm font-medium">Apply</button>
          <a href="/delivery" className="py-1.5 text-sm text-slate-400">Reset</a>
        </form>
        {!k.orders ? <Empty /> : (<>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <Kpi label="Delivered orders" value={n(k.orders)} /><Kpi label="Late %" value={n(k.late_pct, 2) + "%"} />
            <Kpi label="Avg delay (late, days)" value={k.avg_delay == null ? "-" : n(k.avg_delay, 1)} />
            <Kpi label="Review: late" value={k.late_score == null ? "-" : n(k.late_score, 2)} /><Kpi label="Review: on-time" value={k.ontime_score == null ? "-" : n(k.ontime_score, 2)} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Orders by delay bucket"><BarC data={buckets} x="b" y="orders" /></Card>
            <Card title="Avg review by delay bucket"><BarC data={buckets} x="b" y="avg_review" color="#f59e0b" /></Card>
            <Card title="Worst states, late % (min 20 orders)"><BarC data={worst} x="st" y="late_pct" color="#ef4444" /></Card>
            <Card title="Worst sellers by late % (RANK, min 10 orders)">
              <table className="w-full text-sm"><thead className="text-left text-slate-400"><tr><th>#</th><th>Seller</th><th>Orders</th><th>Late %</th></tr></thead>
                <tbody>{sellers.map((s) => <tr key={s.seller_id} className="border-t border-line"><td>{s.rk}</td><td className="font-mono text-xs">{s.seller_id.slice(0, 12)}…</td><td>{s.orders}</td><td>{n(s.late_pct, 1)}</td></tr>)}</tbody></table>
            </Card>
          </div>
          <p className="text-sm"><a className="text-teal underline" href="/api/export?r=states">Download states CSV</a> · <a className="text-teal underline" href="/api/export?r=sellers">Download sellers CSV</a></p>
          <p className="text-xs text-slate-500">Delivered orders only. Late = delivered date after estimated date. Shows association, not causation.</p>
        </>)}
      </div>
    );
  } catch (e) { console.error(e); return <ErrorBox msg="The database could not be reached. Please try again later." />; }
}
