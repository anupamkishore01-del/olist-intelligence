import { q } from "@/lib/db";
import { BarC } from "@/components/Charts";
import { Kpi, Card, ErrorBox, Empty, n } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Retention() {
  try {
    const [k] = await q(`select count(*)::int customers, (100.0*count(*) filter (where orders>=2)/nullif(count(*),0))::float repeat from customer_metrics`);
    if (!k.customers) return <Empty />;
    const [top] = await q(`with b as (select revenue, ntile(5) over (order by revenue desc) q from customer_metrics) select (100*sum(revenue) filter (where q=1)/sum(revenue))::float share from b`);
    const freq = await q(`select case when orders>=4 then '4+' else orders::text end f, count(*)::int customers from customer_metrics group by 1 order by 1`);
    const rfm = await q(`with s as (select m.revenue, ntile(5) over (order by m.last_purchase) r, case when m.orders>=3 then 5 when m.orders=2 then 3 else 1 end f, ntile(5) over (order by m.revenue) mo from customer_metrics m)
      select case when r>=4 and f>=3 then 'Champions' when r<=2 and (f>=3 or mo>=4) then 'At Risk' when f>=3 then 'Loyal Customers' when r>=3 then 'Potential Loyalists' else 'Lost Customers' end segment,
      count(*)::int customers, round(sum(revenue)::numeric,0)::float revenue from s group by 1 order by 3 desc`);
    const rows = await q(`with fm as (select customer_unique_id, date_trunc('month', min(purchased_at)) cohort from delivered_orders group by 1),
      act as (select distinct customer_unique_id, date_trunc('month', purchased_at) m from delivered_orders)
      , x as (select to_char(f.cohort,'YYYY-MM') cohort, ((extract(year from a.m)*12+extract(month from a.m))-(extract(year from f.cohort)*12+extract(month from f.cohort)))::int ms, a.customer_unique_id from act a join fm f using(customer_unique_id))
      select cohort, ms, count(distinct customer_unique_id)::int customers from x where ms <= 12 group by 1,2 order by 1,2`);
    const size: Record<string, number> = {}; const grid: Record<string, Record<number, number>> = {};
    rows.forEach((r) => { grid[r.cohort] ??= {}; grid[r.cohort][r.ms] = r.customers; if (r.ms === 0) size[r.cohort] = r.customers; });
    const cohorts = Object.keys(grid).filter((c) => size[c] >= 100).sort();
    let max = 0.01; cohorts.forEach((c) => { for (let m = 1; m <= 12; m++) max = Math.max(max, (100 * (grid[c][m] ?? 0)) / size[c]); });
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold">Customer retention</h1>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Kpi label="Unique customers" value={n(k.customers)} /><Kpi label="Repeat rate" value={n(k.repeat, 2) + "%"} />
          <Kpi label="Top 20% revenue share" value={n(top.share, 1) + "%"} />
          <Kpi label="Repeat customers" value={n(Math.round((k.customers * k.repeat) / 100))} />
        </div>
        <Card title="Cohort retention heatmap (% of cohort buying again, months after first purchase; cohorts with 100+ customers)">
          <div className="overflow-x-auto"><table className="text-xs"><thead><tr><th className="p-1 text-left">Cohort</th><th className="p-1">Size</th>{Array.from({ length: 13 }, (_, m) => <th key={m} className="p-1">M{m}</th>)}</tr></thead>
            <tbody>{cohorts.map((c) => (<tr key={c}><td className="p-1">{c}</td><td className="p-1 text-slate-400">{size[c]}</td>
              {Array.from({ length: 13 }, (_, m) => { const pct = (100 * (grid[c][m] ?? 0)) / size[c]; const a = m === 0 ? 0.9 : Math.min(1, pct / max) * 0.9;
                return <td key={m} className="p-1 text-center" style={{ background: `rgba(45,212,191,${a})`, color: a > 0.5 ? "#06201c" : "#cbd5e1" }}>{pct === 0 ? "" : pct.toFixed(m === 0 ? 0 : 2)}</td>; })}</tr>))}</tbody></table></div>
        </Card>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Purchase frequency (delivered orders per customer)"><BarC data={freq} x="f" y="customers" /></Card>
          <Card title="RFM segments"><table className="w-full text-sm"><thead className="text-left text-slate-400"><tr><th>Segment</th><th>Customers</th><th>Revenue (BRL)</th></tr></thead>
            <tbody>{rfm.map((r) => <tr key={r.segment} className="border-t border-line"><td>{r.segment}</td><td>{n(r.customers)}</td><td>{n(r.revenue)}</td></tr>)}</tbody></table>
            <a className="mt-3 inline-block text-sm text-teal underline" href="/api/export?r=rfm">Download RFM CSV</a></Card>
        </div>
        <p className="text-xs text-slate-500">Cohort = month of first delivered purchase, by customer_unique_id. RFM: recency and monetary scored 1-5 by quintile; frequency 1 / 2 / 3+ orders.</p>
      </div>
    );
  } catch (e) { console.error(e); return <ErrorBox msg="The database could not be reached. Please try again later." />; }
}
