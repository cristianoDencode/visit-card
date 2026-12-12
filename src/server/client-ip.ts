import "server-only";

// Best-effort client IP for rate limiting. On Vercel (and most reverse
// proxies) `x-real-ip` / the first `x-forwarded-for` entry are set by the
// platform. When running without a proxy these headers can be forged, so the
// login route also limits by e-mail.
export function clientIp(request: Request): string {
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || "unknown";
}
