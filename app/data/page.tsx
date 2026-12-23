import { q } from "@/lib/db";
import { Card, ErrorBox, n } from "@/components/ui";
export const dynamic = "force-dynamic";
const TABLES = ["customers", "geolocation", "order_items", "order_payments", "order_reviews", "orders", "products", "sellers", "product_category_name_translation"];
export default async function DataPage() {
  let body: React.ReactNode;
  try {
    await q("select 1");
    const info = [];
    for (const t of TABLES) {
      const cols = await q(`select column_name c from information_schema.columns where table_name=$1 order by ordinal_position`, [t]);
      const sel = cols.map((c) => `count(*) filter (where "${c.c}" is null)::int as "${c.c}"`).join(",");
      const [r] = await q(`select count(*)::int as total_rows_x${sel ? "," + sel : ""} from ${t}`);
      info.push({ t, total: r.total_rows_x as number, nulls: Object.entries(r).filter(([k, v]) => k !== "total_rows_x" && (v as number) > 0) });
    }
    body = (<>
      <div className="rounded-xl border border-teal/40 bg-teal/10 p-3 text-sm text-teal">Database connected</div>
      <Card title="Tables, row counts and missing values">
        <table className="w-full text-sm"><thead className="text-left text-slate-400"><tr><th>Table</th><th>Rows</th><th>Columns with missing values</th></tr></thead>
          <tbody>{info.map((i) => <tr key={i.t} className="border-t border-line align-top"><td>{i.t}</td><td>{n(i.total)}</td>
            <td className="text-xs text-slate-400">{i.total === 0 ? "Empty: import needed" : i.nulls.length ? i.nulls.map(([k, v]) => `${k}: ${n(v as number)}`).join(", ") : "none"}</td></tr>)}</tbody></table>
        <p className="mt-2 text-xs text-slate-500">Duplicates: primary keys block duplicate rows, and the import skips rows that already exist, so re-running it is safe. Expect about 99,441 orders and 112,650 order items.</p>
      </Card></>);
  } catch (e) { console.error(e); body = <ErrorBox msg="The database could not be reached. Please try again later." />; }
  return (
    <div className="space-y-6"><h1 className="text-xl font-semibold">Data management</h1>{body}
      <Card title="Guided CSV import (run on your computer, not in the browser)">
        <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-300">
          <li>Download the Olist dataset from Kaggle and put the 9 CSV files in the <code>data/</code> folder.</li>
          <li>Put your Supabase connection string in <code>.env</code> as DATABASE_URL.</li>
          <li>Run <code>npm run db:migrate</code> to create tables and views.</li>
          <li>Run <code>npm run db:import</code>. It checks the columns, loads each file and prints rows in file vs rows inserted.</li>
          <li>Run <code>npm run db:verify</code>, then refresh this page to see the counts.</li>
        </ol>
        <p className="mt-2 text-xs text-slate-500">Browser upload is disabled on purpose: it would need a database write key on the website, which is a security risk.</p>
      </Card></div>
  );
}
