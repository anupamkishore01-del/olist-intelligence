import { NextResponse, type NextRequest } from "next/server";
import { authConfigured, isAuthorized, UNAUTHORIZED_HEADERS } from "@/lib/auth";

export async function middleware(req: NextRequest) {
  if (!authConfigured()) {
    // Public demo mode: no DASHBOARD_USER/DASHBOARD_PASSWORD set.
    return NextResponse.next();
  }
  if (await isAuthorized(req.headers.get("authorization"))) return NextResponse.next();
  return new NextResponse("Authentication required", { status: 401, headers: UNAUTHORIZED_HEADERS });
}

export const config = {
  // Protect pages and API routes; skip static assets.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
