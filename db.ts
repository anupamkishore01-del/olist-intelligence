import { Pool } from "pg";
let pool: Pool | undefined;
export async function q<T = any>(text: string, params: any[] = []): Promise<T[]> {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
  pool ??= new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 3 });
  return (await pool.query(text, params)).rows;
}
