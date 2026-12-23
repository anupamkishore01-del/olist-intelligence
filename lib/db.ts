import { Pool } from "pg";

// TLS is verified by default. Supabase's pooler uses a certificate signed by
// Supabase's own CA, so set DATABASE_SSL_CA to that CA certificate (PEM text,
// or base64-encoded PEM) from Supabase > Project Settings > Database > SSL.
// DATABASE_SSL_INSECURE=true disables verification entirely and must only be
// used for local development -- it allows man-in-the-middle attacks.
export function sslConfig(): { rejectUnauthorized: boolean; ca?: string } {
  if (process.env.DATABASE_SSL_INSECURE === "true") {
    console.warn("WARNING: DATABASE_SSL_INSECURE=true -- database TLS certificate verification is DISABLED.");
    return { rejectUnauthorized: false };
  }
  const raw = process.env.DATABASE_SSL_CA?.trim();
  if (raw) {
    const ca = raw.includes("BEGIN CERTIFICATE") ? raw.replace(/\\n/g, "\n") : Buffer.from(raw, "base64").toString("utf8");
    return { rejectUnauthorized: true, ca };
  }
  return { rejectUnauthorized: true };
}

let pool: Pool | undefined;
export async function q<T = any>(text: string, params: any[] = []): Promise<T[]> {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
  pool ??= new Pool({ connectionString: process.env.DATABASE_URL, ssl: sslConfig(), max: 3 });
  return (await pool.query(text, params)).rows;
}
