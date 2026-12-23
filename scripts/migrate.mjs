import 'dotenv/config';
import { sslConfig } from './ssl.mjs';
import fs from 'node:fs';
import pg from 'pg';
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: sslConfig() });
await client.connect();
for (const f of fs.readdirSync('supabase/migrations').sort()) {
  await client.query(fs.readFileSync(`supabase/migrations/${f}`, 'utf8'));
  console.log('applied', f);
}
await client.end();
