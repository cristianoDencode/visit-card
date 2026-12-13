export function getAppUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export function getCardUrl(slug: string): string {
  return `${getAppUrl()}/c/${slug}`;
}

export function getShareUrl(slug: string, token: string): string {
  return `${getCardUrl(slug)}?t=${encodeURIComponent(token)}`;
}
