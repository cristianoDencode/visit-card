export const SHARE_DURATION_IDS = ["1h", "24h", "7d", "30d"] as const;
export type ShareDuration = (typeof SHARE_DURATION_IDS)[number];

const HOUR = 60 * 60;
export const SHARE_DURATIONS: Record<ShareDuration, { label: string; seconds: number }> = {
  "1h": { label: "1 hora", seconds: HOUR },
  "24h": { label: "24 horas", seconds: 24 * HOUR },
  "7d": { label: "7 dias", seconds: 7 * 24 * HOUR },
  "30d": { label: "30 dias", seconds: 30 * 24 * HOUR },
};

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
  return new Date(now.getTime() + SHARE_DURATIONS[duration].seconds * 1000).toISOString();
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

// Appends the share token to an internal href: "?t=" or "&t=" depending on the href.
export function withToken(href: string, token: string | null): string {
  if (!token) return href;
  const sep = href.includes("?") ? "&" : "?";
  return `${href}${sep}t=${encodeURIComponent(token)}`;
}
