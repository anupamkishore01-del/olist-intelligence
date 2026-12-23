// Shared TLS config for the db scripts. Verified by default; see lib/db.ts.
// Set DATABASE_SSL_CA to the Supabase CA (PEM or base64-encoded PEM).
// DATABASE_SSL_INSECURE=true disables verification (local dev only).
export function sslConfig() {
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
