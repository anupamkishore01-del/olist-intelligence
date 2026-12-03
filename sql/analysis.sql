-- ### 1. Multi-table join: delivery and reviews by customer state
-- Does: joins orders, customers (via delivered_orders) and reviews. Why: compares regions fairly. Answers: which regions have worse delivery and reviews. Result: late % and avg score per state.
select d.customer_state, count(*) as orders,
       round(100.0 * avg(d.is_late::int), 1) as late_pct,
       round(avg(r.review_score), 2) as avg_review
from delivered_orders d join latest_review r using (order_id)
group by d.customer_state having count(*) >= 100 order by late_pct desc;
-- ### 2. CTE: delivery delay buckets vs review score
-- Does: groups orders into delay buckets. Why: shows whether worse delays go with worse reviews. Answers: do late deliveries relate to poor reviews. Result: avg score per bucket (association only).
with b as (select order_id, delay_bucket from delivered_orders)
select b.delay_bucket, count(*) as orders, round(avg(r.review_score), 2) as avg_review
from b join latest_review r using (order_id) group by 1 order by min(case b.delay_bucket when 'on_time' then 0 when '1-3 days late' then 1 when '4-7 days late' then 2 else 3 end);
-- ### 3. RANK(): worst sellers by late delivery (min 30 orders)
-- Does: ranks sellers by late %. Why: finds problem sellers with enough volume. Answers: which sellers perform worst. Result: rank 1 = highest late %.
with s as (
  select i.seller_id, count(distinct d.order_id) as orders, avg(d.is_late::int) as late_rate
  from order_items i join delivered_orders d using (order_id) group by i.seller_id having count(distinct d.order_id) >= 30)
select seller_id, orders, round(100 * late_rate, 1) as late_pct,
       rank() over (order by late_rate desc) as worst_rank
from s order by worst_rank limit 20;
-- ### 4. LAG(): days between a customer's consecutive purchases
-- Does: finds each repeat customer's previous purchase. Why: measures repurchase timing. Answers: how soon do repeat buyers come back. Result: gap in days.
select customer_unique_id, order_id, purchased_at,
       lag(purchased_at) over (partition by customer_unique_id order by purchased_at) as prev_purchase,
       date_diff('day', lag(purchased_at) over (partition by customer_unique_id order by purchased_at), purchased_at) as days_since_prev
from delivered_orders
where customer_unique_id in (select customer_unique_id from customer_metrics where orders >= 2)
order by customer_unique_id, purchased_at;
-- ### 5. Monthly cohort retention
-- Does: cohort = month of first delivered purchase; counts customers active N months later. Why: shows how many come back. Answers: is retention improving. Result: retention % by cohort and month offset.
with first_m as (
  select customer_unique_id, date_trunc('month', min(purchased_at)) as cohort from delivered_orders group by 1),
act as (select distinct customer_unique_id, date_trunc('month', purchased_at) as m from delivered_orders),
x as (select f.cohort,
        (extract(year from a.m) * 12 + extract(month from a.m)) - (extract(year from f.cohort) * 12 + extract(month from f.cohort)) as months_since,
        a.customer_unique_id
      from act a join first_m f using (customer_unique_id))
select cohort, months_since, count(distinct customer_unique_id) as customers,
       round(100.0 * count(distinct customer_unique_id) / max(count(distinct customer_unique_id)) filter (where months_since = 0) over (partition by cohort), 2) as retention_pct
from x group by cohort, months_since order by cohort, months_since;
-- ### 6. RFM segmentation
-- Does: scores recency (1-5), frequency (1 / 2 / 3+ orders), monetary (1-5) then labels segments. Why: targets customer groups. Answers: who are best and at-risk customers. Result: customers and revenue per segment.
with ref as (select max(last_purchase) as today from customer_metrics),
s as (
  select m.customer_unique_id, m.orders, m.revenue,
         ntile(5) over (order by m.last_purchase) as r,
         case when m.orders >= 3 then 5 when m.orders = 2 then 3 else 1 end as f,
         ntile(5) over (order by m.revenue) as mo
  from customer_metrics m)
select case when r >= 4 and f >= 3 then 'Champions'
            when r <= 2 and (f >= 3 or mo >= 4) then 'At Risk'
            when f >= 3 then 'Loyal Customers'
            when r >= 3 then 'Potential Loyalists'
            else 'Lost Customers' end as segment,
       count(*) as customers, round(sum(revenue)::numeric, 0) as revenue
from s group by 1 order by revenue desc;
-- ### 7. Top 20% customer revenue share
-- Does: ranks customers by revenue and sums the top fifth. Why: shows revenue concentration. Answers: how dependent is revenue on few customers. Result: share %.
with b as (select revenue, ntile(5) over (order by revenue desc) q from customer_metrics)
select round(100 * sum(revenue) filter (where q = 1) / sum(revenue), 2) as top20_share_pct from b;
