import 'dotenv/config';
import { sslConfig } from './ssl.mjs';
import pg from 'pg';
const c = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: sslConfig() });
await c.connect();
for (const t of ['customers','geolocation','sellers','products','product_category_name_translation','orders','order_items','order_payments','order_reviews']) {
  console.log(t.padEnd(36), (await c.query(`SELECT count(*) FROM ${t}`)).rows[0].count);
}
console.log('expected approx: customers 99441, orders 99441, order_items 112650, payments 103886, reviews ~99224, sellers 3095, products 32951, translation 71');
await c.end();
