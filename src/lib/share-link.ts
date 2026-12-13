export const SHARE_DURATION_IDS = ["1h", "24h", "7d", "30d", "never"] as const;
export type ShareDuration = (typeof SHARE_DURATION_IDS)[number];

const HOUR = 60 * 60;
// seconds null = never expires (fixed link with a hash, e.g. for a printed QR; still revocable).
export const SHARE_DURATIONS: Record<ShareDuration, { label: string; seconds: number | null }> = {
  "1h": { label: "1 hora", seconds: HOUR },
  "24h": { label: "24 horas", seconds: 24 * HOUR },
  "7d": { label: "7 dias", seconds: 7 * 24 * HOUR },
  "30d": { label: "30 dias", seconds: 30 * 24 * HOUR },
  never: { label: "Sem prazo", seconds: null },
};

// expires_at is NOT NULL and compared as an ISO string: a far-future date keeps every query unchanged.
export const NEVER_EXPIRES_AT = "9999-12-31T23:59:59.999Z";

export const SHARE_TOKEN_REGEX = /^[A-Za-z0-9_-]{22}$/;
export const MAX_ACTIVE_SHARE_LINKS = 50;

// 16 random bytes -> base64url without padding = 22 chars.
export function generateShareToken(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function computeExpiresAt(duration: ShareDuration, now: Date = new Date()): string {
  const seconds = SHARE_DURATIONS[duration].seconds;
  if (seconds === null) return NEVER_EXPIRES_AT;
  return new Date(now.getTime() + seconds * 1000).toISOString();
}

export function isShareLinkActive(expiresAt: string, now: Date = new Date()): boolean {
  return expiresAt > now.toISOString();
}

export function formatExpiresAt(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(iso));
}

export function describeExpiry(expiresAt: string): string {
  return expiresAt === NEVER_EXPIRES_AT ? "Sem prazo" : `Válido até ${formatExpiresAt(expiresAt)}`;
}

// Appends the share token to an internal href: "?t=" or "&t=" depending on the href.
export function withToken(href: string, token: string | null): string {
  if (!token) return href;
  const sep = href.includes("?") ? "&" : "?";
  return `${href}${sep}t=${encodeURIComponent(token)}`;
}
