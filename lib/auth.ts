// Optional HTTP Basic Auth for the dashboard.
// Set BOTH DASHBOARD_USER and DASHBOARD_PASSWORD to require a login for all
// pages and /api/export. When either is unset the site stays public (demo
// mode over the public Olist dataset) and a warning is logged. Set them
// before pointing this app at any non-public data.

export function authConfigured(): boolean {
  return Boolean(process.env.DASHBOARD_USER && process.env.DASHBOARD_PASSWORD);
}

async function digest(s: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
}

// Constant-time comparison: compare fixed-length SHA-256 digests so neither
// length nor prefix information leaks through timing.
async function safeEqual(a: string, b: string): Promise<boolean> {
  const [da, db] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < da.length; i++) diff |= da[i] ^ db[i];
  return diff === 0;
}

export async function isAuthorized(authHeader: string | null): Promise<boolean> {
  if (!authConfigured()) return true; // public demo mode
  if (!authHeader?.startsWith("Basic ")) return false;
  let decoded: string;
  try {
    decoded = atob(authHeader.slice(6));
  } catch {
    return false;
  }
  const sep = decoded.indexOf(":");
  if (sep < 0) return false;
  const [userOk, passOk] = await Promise.all([
    safeEqual(decoded.slice(0, sep), process.env.DASHBOARD_USER!),
    safeEqual(decoded.slice(sep + 1), process.env.DASHBOARD_PASSWORD!),
  ]);
  return userOk && passOk;
}

export const UNAUTHORIZED_HEADERS = { "WWW-Authenticate": 'Basic realm="Olist Intelligence", charset="UTF-8"' };
