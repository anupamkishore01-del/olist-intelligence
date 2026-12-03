import { test, expect } from "@playwright/test";
// Needs a populated database (see README).
const pages: [string, string][] = [["/", "Overview"], ["/delivery", "Delivery performance"], ["/retention", "Customer retention"], ["/sql", "SQL analysis"], ["/data", "Data management"], ["/docs", "Project documentation"]];
for (const [p, h] of pages) test(`${p} loads`, async ({ page }) => { await page.goto(p); await expect(page.locator("h1")).toContainText(h); });
test("sidebar navigation works", async ({ page }) => { await page.goto("/"); await page.getByRole("link", { name: "Retention" }).click(); await expect(page).toHaveURL(/retention/); });
test("delivery state filter updates URL", async ({ page }) => { await page.goto("/delivery"); await page.selectOption("select[name=state]", "SP"); await page.getByRole("button", { name: "Apply" }).click(); await expect(page).toHaveURL(/state=SP/); });
test("mobile layout has no sideways scroll", async ({ page }) => { await page.setViewportSize({ width: 390, height: 800 }); await page.goto("/docs"); expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy(); });
test("CSV export returns csv", async ({ request }) => { const r = await request.get("/api/export?r=states"); expect(r.headers()["content-type"]).toContain("text/csv"); });
