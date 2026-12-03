-- OLIST INTELLIGENCE: schema. Column names match the Kaggle CSV headers (typos like "lenght" are original).
create table if not exists customers (
  customer_id text primary key,
  customer_unique_id text not null,
  customer_zip_code_prefix text,
  customer_city text,
  customer_state char(2)
);
-- Deduplicated: the raw file has ~1M rows, many repeated per zip prefix. One row per prefix (average lat/lng).
create table if not exists geolocation (
  geolocation_zip_code_prefix text primary key,
  geolocation_lat double precision,
  geolocation_lng double precision,
  geolocation_city text,
  geolocation_state char(2)
);
create table if not exists sellers (
  seller_id text primary key,
  seller_zip_code_prefix text,
  seller_city text,
  seller_state char(2)
);
create table if not exists products (
  product_id text primary key,
  product_category_name text,
  product_name_lenght int,
  product_description_lenght int,
  product_photos_qty int,
  product_weight_g int,
  product_length_cm int,
  product_height_cm int,
  product_width_cm int
);
create table if not exists product_category_name_translation (
  product_category_name text primary key,
  product_category_name_english text
);
create table if not exists orders (
  order_id text primary key,
  customer_id text not null references customers(customer_id),
  order_status text not null,
  order_purchase_timestamp timestamp,
  order_approved_at timestamp,
  order_delivered_carrier_date timestamp,
  order_delivered_customer_date timestamp,
  order_estimated_delivery_date timestamp
);
create table if not exists order_items (
  order_id text not null references orders(order_id),
  order_item_id int not null,
  product_id text not null references products(product_id),
  seller_id text not null references sellers(seller_id),
  shipping_limit_date timestamp,
  price numeric(10,2) not null,
  freight_value numeric(10,2) not null,
  primary key (order_id, order_item_id)
);
create table if not exists order_payments (
  order_id text not null references orders(order_id),
  payment_sequential int not null,
  payment_type text,
  payment_installments int,
  payment_value numeric(10,2),
  primary key (order_id, payment_sequential)
);
-- review_id is NOT unique in the raw data, so the key is composite.
create table if not exists order_reviews (
  review_id text not null,
  order_id text not null references orders(order_id),
  review_score int check (review_score between 1 and 5),
  review_comment_title text,
  review_comment_message text,
  review_creation_date timestamp,
  review_answer_timestamp timestamp,
  primary key (review_id, order_id)
);
create index if not exists idx_customers_unique on customers(customer_unique_id);
create index if not exists idx_customers_state on customers(customer_state);
create index if not exists idx_orders_customer on orders(customer_id);
create index if not exists idx_orders_purchase on orders(order_purchase_timestamp);
create index if not exists idx_orders_status on orders(order_status);
create index if not exists idx_items_seller on order_items(seller_id);
create index if not exists idx_items_product on order_items(product_id);
create index if not exists idx_reviews_order on order_reviews(order_id);
