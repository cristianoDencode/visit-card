import { NextResponse, type NextRequest } from "next/server";

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function allowedHosts(request: NextRequest): Set<string> {
  const hosts = new Set<string>();
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (host) hosts.add(host.toLowerCase());
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl) {
    try {
      hosts.add(new URL(appUrl).host.toLowerCase());
    } catch {
      /* invalid env: ignore */
    }
  }
  return hosts;
}

// CSRF defense in depth (the session cookie is already SameSite=Lax): a
// browser always sends `Origin` on cross-site POST/PUT/PATCH/DELETE, so any
// mutating API call coming from another site is refused. Non-browser clients
// (scripts, curl) send no Origin and are not a CSRF vector.
export function proxy(request: NextRequest) {
  if (!UNSAFE_METHODS.has(request.method)) return NextResponse.next();

  const origin = request.headers.get("origin");
  if (origin) {
    let originHost = "";
    try {
      originHost = new URL(origin).host.toLowerCase();
    } catch {
      originHost = "";
    }
    if (!allowedHosts(request).has(originHost)) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Origem não permitida" } },
        { status: 403 },
      );
    }
  } else if (request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Origem não permitida" } },
      { status: 403 },
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
