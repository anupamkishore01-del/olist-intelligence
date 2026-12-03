-- Phase 2: reusable views. Aggregate BEFORE joining to avoid double counting.
drop view if exists customer_metrics cascade;
drop view if exists order_revenue cascade;
drop view if exists latest_review cascade;
drop view if exists delivered_orders cascade;

create view delivered_orders as
select o.order_id, c.customer_unique_id, c.customer_state,
       o.order_purchase_timestamp as purchased_at,
       o.order_delivered_customer_date::date as delivered_date,
       o.order_estimated_delivery_date::date as estimated_date,
       (o.order_delivered_customer_date::date - o.order_estimated_delivery_date::date) as delay_days,
       (o.order_delivered_customer_date::date > o.order_estimated_delivery_date::date) as is_late,
       case when o.order_delivered_customer_date::date <= o.order_estimated_delivery_date::date then 'on_time'
            when o.order_delivered_customer_date::date - o.order_estimated_delivery_date::date <= 3 then '1-3 days late'
            when o.order_delivered_customer_date::date - o.order_estimated_delivery_date::date <= 7 then '4-7 days late'
            else '8+ days late' end as delay_bucket
from orders o join customers c using (customer_id)
where o.order_status = 'delivered' and o.order_delivered_customer_date is not null;

create view latest_review as
select order_id, review_score from (
  select order_id, review_score,
         row_number() over (partition by order_id order by review_creation_date desc, review_id) rn
  from order_reviews) t where rn = 1;

create view order_revenue as
select order_id, sum(price) as revenue, sum(freight_value) as freight
from order_items group by order_id;

create view customer_metrics as
select d.customer_unique_id,
       count(distinct d.order_id) as orders,
       coalesce(sum(r.revenue), 0) as revenue,
       min(d.purchased_at) as first_purchase,
       max(d.purchased_at) as last_purchase
from delivered_orders d left join order_revenue r using (order_id)
group by d.customer_unique_id;
