// Loads the 9 Olist CSVs. Safe to re-run: duplicates are skipped (ON CONFLICT DO NOTHING).
import 'dotenv/config';
import { sslConfig } from './ssl.mjs';
import fs from 'node:fs';
import { pipeline } from 'node:stream/promises';
import pg from 'pg';
import { from as copyFrom } from 'pg-copy-streams';

const DIR = process.env.DATA_DIR || 'data';
// Order matters because of foreign keys.
const FILES = [
  ['olist_customers_dataset.csv', 'customers'],
  ['olist_sellers_dataset.csv', 'sellers'],
  ['olist_products_dataset.csv', 'products'],
  ['product_category_name_translation.csv', 'product_category_name_translation'],
  ['olist_geolocation_dataset.csv', 'geolocation'],
  ['olist_orders_dataset.csv', 'orders'],
  ['olist_order_items_dataset.csv', 'order_items'],
  ['olist_order_payments_dataset.csv', 'order_payments'],
  ['olist_order_reviews_dataset.csv', 'order_reviews'],
];

const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: sslConfig() });
await client.connect();

for (const [file, table] of FILES) {
  const path = `${DIR}/${file}`;
  if (!fs.existsSync(path)) { console.log(`SKIP ${table}: ${path} not found`); continue; }
  const header = fs.readFileSync(path, 'utf8').split(/\r?\n/, 1)[0].replace(/^\uFEFF/, '');
  const cols = header.split(',').map((c) => `"${c.replace(/"/g, '')}"`).join(',');

  await client.query('BEGIN');
  await client.query(`CREATE TEMP TABLE stage ON COMMIT DROP AS SELECT * FROM ${table} WITH NO DATA`);
  await pipeline(
    fs.createReadStream(path),
    client.query(copyFrom(`COPY stage (${cols}) FROM STDIN WITH (FORMAT csv, HEADER true)`)),
  );
  const staged = (await client.query('SELECT count(*) FROM stage')).rows[0].count;
  const insert = table === 'geolocation'
    ? `INSERT INTO geolocation SELECT geolocation_zip_code_prefix, avg(geolocation_lat), avg(geolocation_lng),
         min(geolocation_city), min(geolocation_state) FROM stage GROUP BY 1 ON CONFLICT DO NOTHING`
    : `INSERT INTO ${table} SELECT * FROM stage ON CONFLICT DO NOTHING`;
  const res = await client.query(insert);
  await client.query('COMMIT');
  console.log(`${table}: ${staged} rows in file, ${res.rowCount} inserted`);
}
await client.end();
