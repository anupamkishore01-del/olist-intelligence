# Number check (2026-12-04)
Ran supabase/migrations/002_views.sql and sql/analysis.sql unchanged in DuckDB on a public copy of the Olist CSVs
(github.com/spdrio/Brazilian-E-Commerce-Public-Dataset-by-Olist, an older release: 100,000 review rows; current Kaggle release has ~99,224).
| Claimed | Reproduced | Status |
|---|---|---|
| late share 6.77% | 6.77% | exact |
| repeat rate 3.0% | 3.00% | exact |
| top-20% revenue 56.6% | 56.62% | exact |
| worst states AL, MA, SE | AL 21.4, MA 17.4, SE 15.2 | exact |
| review late 2.27 | 2.26 | off by 0.01 |
| review on-time 4.29 | 4.28 | off by 0.01 |
Review averages differ by 0.01 on this copy, most likely because of the reviews-file release. Changing how the latest review is chosen did not close the gap.
Re-check on the live Supabase DB with: select is_late, round(avg(r.review_score),2) from delivered_orders d join latest_review r using(order_id) group by 1;
