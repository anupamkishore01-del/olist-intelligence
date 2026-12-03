# Build the report in Power BI Desktop (step by step)

Power BI Desktop is free and runs on Windows only (get it from the Microsoft Store: search "Power BI Desktop").
No Mac? Use a Windows PC or the free lab/college computer. You do not need to know anything first.

You will make 3 pages. It takes about 30-45 minutes. The files you need are already in `powerbi/data/`.

## Step 0: Load the data
1. Open Power BI Desktop. Click **Get data** > **Text/CSV**.
2. Pick `monthly_revenue_ontime.csv` > **Load**. Repeat for `review_by_delay.csv` and `state_late_rates.csv`.
   You now see 3 tables on the right side ("Data" pane).
3. Click **Transform data** only if a column looks wrong. Check that `month` is Text (not Date), so it stays in order.

## Page 1: Revenue trend
1. Click **Line chart** (icon in the Visualizations pane). Drag it onto the page, make it big.
2. Drag `month` into **X-axis**. Drag `revenue` into **Y-axis**.
3. Add 3 **Card** visuals on top: drag `orders` (set to Sum) into one; make one with a measure:
   Home > **New measure**, type `On time % = AVERAGE(monthly_revenue_ontime[on_time_pct])`.
4. Click the chart, open the paint-roller tab (Format) > turn **Title** on: "Monthly revenue".

## Page 2: On-time rate + reviews by delay
1. Click **+** at the bottom to add a page.
2. **Line chart**: `month` on X-axis, `on_time_pct` on Y-axis. Title: "On-time rate by month".
3. **Clustered column chart**: `delay_bucket` on X-axis, `avg_review` on Y-axis. Title: "Review score by delay".
4. Click the column chart > Format > **Data labels** ON. To keep the order on time / 1-3 / 4-7 / 8+: click the "..." on the chart > **Sort axis** > sort by `orders` (descending) works, or add a column `sort` 0-3 in Excel and sort by it.

## Page 3: State late rates
1. Add a page. Insert a **Clustered bar chart**.
2. `state` on Y-axis, `late_pct` on X-axis. "..." > **Sort descending** by `late_pct`.
3. Data labels ON. Optional: add a **Slicer** with `state` so you can pick states.

## Save and export (this is what goes in your repo)
1. **File > Save as** > `Olist_Delivery_Report.pbix` > save into the `powerbi/report/` folder.
2. **File > Export > Export to PDF** > `Olist_Delivery_Report_PowerBI.pdf` into the same folder.
3. Screenshots: press **Win + Shift + S**, drag over each page, save into `powerbi/screenshots/` as `pbi-page1.png`, `pbi-page2.png`, `pbi-page3.png`.
4. Commit and push to GitHub.

## If you want to point Power BI at your database instead of CSVs
Get data > **PostgreSQL database** > use your Supabase host and database `postgres`. (Use the Session pooler host.)
CSV is easier for a first report.
