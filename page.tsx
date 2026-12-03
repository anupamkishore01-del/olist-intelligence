import fs from "node:fs";
import path from "node:path";
export const dynamic = "force-dynamic";
export default function SqlPage() {
  const raw = fs.readFileSync(path.join(process.cwd(), "sql", "analysis.sql"), "utf8");
  const blocks = raw.split("-- ### ").slice(1).map((b) => {
    const l = b.split("\n"); const m = l[1].replace(/^-- /, "").match(/Does: (.*?) Why: (.*?) Answers: (.*?) Result: (.*)/);
    return { title: l[0], does: m?.[1], why: m?.[2], answers: m?.[3], result: m?.[4], sql: l.slice(2).join("\n").trim() };
  });
  return (
    <div className="space-y-6"><h1 className="text-xl font-semibold">SQL analysis</h1>
      <p className="text-sm text-slate-400">These are the exact queries in sql/analysis.sql. They run on the views from migration 002.</p>
      {blocks.map((b) => (
        <div key={b.title} className="rounded-xl border border-line bg-panel p-4">
          <h2 className="font-medium text-teal">{b.title}</h2>
          <dl className="my-2 grid gap-1 text-sm md:grid-cols-2">
            <div><dt className="text-slate-400">What it does</dt><dd>{b.does}</dd></div><div><dt className="text-slate-400">Why it is needed</dt><dd>{b.why}</dd></div>
            <div><dt className="text-slate-400">Business question</dt><dd>{b.answers}</dd></div><div><dt className="text-slate-400">What the result means</dt><dd>{b.result}</dd></div>
          </dl>
          <pre className="overflow-x-auto rounded bg-navy p-3 text-xs text-slate-300">{b.sql}</pre>
        </div>))}
    </div>
  );
}
