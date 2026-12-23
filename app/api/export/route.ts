import { createHash } from "node:crypto";
import { q } from "@/lib/db";
import { isAuthorized, UNAUTHORIZED_HEADERS } from "@/lib/auth";

export const dynamic = "force-dynamic";

const R: Record<string, string> = {
  states: `select customer_state, count(*)::int orders, round(100.0*avg(is_late::int),1)::float late_pct, round(avg(delay_days) filter (where is_late),1)::float avg_delay_days from delivered_orders group by 1 having count(*)>=20 order by 3 desc`,
  sellers: `select i.seller_id, count(distinct d.order_id)::int orders, round(100.0*count(distinct d.order_id) filter (where d.is_late)/count(distinct d.order_id),1)::float late_pct from delivered_orders d join order_items i using(order_id) group by 1 having count(distinct d.order_id)>=30 order by 3 desc limit 100`,
  rfm: `with s as (select m.revenue, ntile(5) over (order by m.last_purchase) r, case when m.orders>=3 then 5 when m.orders=2 then 3 else 1 end f, ntile(5) over (order by m.revenue) mo from customer_metrics m)
    select case when r>=4 and f>=3 then 'Champions' when r<=2 and (f>=3 or mo>=4) then 'At Risk' when f>=3 then 'Loyal Customers' when r>=3 then 'Potential Loyalists' else 'Lost Customers' end segment, count(*)::int customers, round(sum(revenue)::numeric,0)::float revenue from s group by 1 order by 3 desc`,
};

// Simple in-memory rate limit (per instance): 30 export requests/minute/IP.
// For multi-instance deployments use a shared store or platform rate limiting.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 10_000) hits.clear(); // crude memory bound
  return recent.length > MAX_PER_WINDOW;
}

// Neutralise CSV formula injection and quote as needed.
const esc = (v: any) => {
  if (v == null) return "";
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: Request) {
  // Defence in depth: check auth here too, not only in middleware.
  if (!(await isAuthorized(req.headers.get("authorization")))) {
    return new Response("Authentication required", { status: 401, headers: UNAUTHORIZED_HEADERS });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) return new Response("Too many requests", { status: 429, headers: { "Retry-After": "60" } });

  const r = new URL(req.url).searchParams.get("r") ?? "";
  if (!Object.hasOwn(R, r)) return new Response("Unknown report", { status: 400 });
  try {
    let rows = await q(R[r]);
    if (r === "sellers") {
      // Export a stable hash instead of the raw seller_id.
      rows = rows.map(({ seller_id, ...rest }: any) => ({
        seller_id_hash: createHash("sha256").update(String(seller_id)).digest("hex").slice(0, 16),
        ...rest,
      }));
    }
    const cols = rows.length ? Object.keys(rows[0]) : [];
    const csv = [cols.join(","), ...rows.map((x: any) => cols.map((c) => esc(x[c])).join(","))].join("\n");
    return new Response(csv, { headers: { "content-type": "text/csv", "content-disposition": `attachment; filename=${r}.csv` } });
  } catch (e) {
    console.error("export failed", e);
    return new Response("Export failed. Please try again later.", { status: 500 });
  }
}
