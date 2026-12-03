import "./globals.css";
import Link from "next/link";
export const metadata = { title: "OLIST INTELLIGENCE", description: "E-commerce delivery and retention analytics" };
const links = [["/", "Overview"], ["/delivery", "Delivery"], ["/retention", "Retention"], ["/sql", "SQL Analysis"], ["/data", "Data"], ["/docs", "Docs"]];
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body className="md:flex min-h-screen">
      <nav className="border-b border-line bg-panel p-4 md:w-56 md:border-b-0 md:border-r">
        <div className="mb-4 font-semibold tracking-wide text-teal">OLIST INTELLIGENCE</div>
        <div className="flex gap-3 md:flex-col">{links.map(([h, t]) => <Link key={h} href={h} className="rounded px-2 py-1 text-sm text-slate-300 hover:bg-line">{t}</Link>)}</div>
      </nav>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </body></html>
  );
}
