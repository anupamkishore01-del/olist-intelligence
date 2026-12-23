import { q } from "@/lib/db";
import { LineC, BarC } from "@/components/Charts";
import { Kpi, Card, ErrorBox, Empty, n } from "@/components/ui";
export const dynamic = "force-dynamic";
const M = "to_char(date_trunc('month', o.order_purchase_timestamp),'YYYY-MM')";
export default async function Overview() {
  try {
    const [k] = await q(`select (select count(*) from orders)::int orders,
      (select coalesce(sum(price),0) from order_items)::float revenue,
      (select count(distinct customer_unique_id) from customers)::int customers,
      (select avg(review_score) from latest_review)::float score,
      (select 100*avg((not is_late)::int) from delivered_orders)::float ontime,
      (select 100.0*count(*) filter (where orders>=2)/nullif(count(*),0) from customer_metrics)::float repeat`);
    if (!k.orders) return <Empty />;
    const [rev, ontime, score] = await Promise.all([
      q(`select ${M} m, count(distinct o.order_id)::int orders, coalesce(sum(i.price),0)::float revenue from orders o left join order_items i using(order_id) where o.order_purchase_timestamp is not null group by 1 order by 1`),
      q(`select to_char(date_trunc('month', purchased_at),'YYYY-MM') m, (100*avg((not is_late)::int))::float ontime from delivered_orders group by 1 order by 1`),
      q(`select ${M} m, avg(r.review_score)::float score from orders o join latest_review r using(order_id) group by 1 order by 1`),
    ]);
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold">Overview</h1>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
          <Kpi label="Total orders" value={n(k.orders)} /><Kpi label="Revenue (BRL)" value={"R$ " + n(k.revenue)} />
          <Kpi label="Unique customers" value={n(k.customers)} /><Kpi label="Avg review" value={n(k.score, 2)} />
          <Kpi label="On-time delivery" value={n(k.ontime, 1) + "%"} /><Kpi label="Repeat rate" value={n(k.repeat, 1) + "%"} />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Monthly revenue (BRL, item price)"><LineC data={rev} x="m" y="revenue" /></Card>
          <Card title="Monthly order volume"><BarC data={rev} x="m" y="orders" /></Card>
          <Card title="On-time delivery % by purchase month"><LineC data={ontime} x="m" y="ontime" color="#3b82f6" /></Card>
          <Card title="Average review score by month"><LineC data={score} x="m" y="score" color="#f59e0b" /></Card>
        </div>
      </div>
    );
  } catch (e) { console.error(e); return <ErrorBox msg="The database could not be reached. Please try again later." />; }
}
