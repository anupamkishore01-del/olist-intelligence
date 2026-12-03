import React from "react";
export const Kpi = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border border-line bg-panel p-4"><div className="text-xs uppercase tracking-wide text-slate-400">{label}</div><div className="mt-1 text-2xl font-semibold text-teal">{value}</div></div>
);
export const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="rounded-xl border border-line bg-panel p-4"><h3 className="mb-2 text-sm font-medium text-slate-300">{title}</h3>{children}</div>
);
export const ErrorBox = ({ msg }: { msg: string }) => (
  <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-6"><div className="font-medium text-red-300">Could not load data</div><p className="mt-1 text-sm text-slate-300">{msg}</p><p className="mt-2 text-sm text-slate-400">Check DATABASE_URL in .env, then run npm run db:migrate and npm run db:import.</p></div>
);
export const Empty = () => (
  <div className="rounded-xl border border-line bg-panel p-6"><div className="font-medium">No data yet</div><p className="mt-1 text-sm text-slate-400">The database is empty. Run: npm run db:migrate, then npm run db:import (CSV files in the data/ folder).</p></div>
);
export const n = (v: number, d = 0) => v.toLocaleString("en-IN", { maximumFractionDigits: d });
