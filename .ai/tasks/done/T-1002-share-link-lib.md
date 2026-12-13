---
id: T-1002
title: lib share-link (token, validade, withToken) + getShareUrl
epic: E10-private-share
agent: coder
depends: [T-1001]
skill: testing-vitest
estimate: S
---

# T-1002 — Funções puras de link temporário

## Objetivo
Existe `src/lib/share-link.ts` com funções PURAS (sem banco) para gerar token, calcular validade,
formatar data e repassar o token em URLs. `getShareUrl` em `app-url.ts`. Tudo com testes.

## Ler antes (máx 4)
- `.ai/rag/chunks/private-share-links.md`
- `src/lib/app-url.ts` e `src/lib/app-url.test.ts`

## Arquivos
- criar: `src/lib/share-link.ts`
- criar: `src/lib/share-link.test.ts`
- editar: `src/lib/app-url.ts` (+ teste em `src/lib/app-url.test.ts`)

## Passos
1. Crie `src/lib/share-link.ts` com o código abaixo (copie igual).
2. Em `app-url.ts` adicione no fim:
   `export function getShareUrl(slug: string, token: string): string { return `${getCardUrl(slug)}?t=${encodeURIComponent(token)}`; }`
3. Crie `src/lib/share-link.test.ts` com os testes listados nos critérios.
4. Em `app-url.test.ts` adicione 1 teste: com `NEXT_PUBLIC_APP_URL=https://x.com`, `getShareUrl("ana", "abc")` → `"https://x.com/c/ana?t=abc"`.
5. `node .ai/scripts/verify.mjs`.

## Código de referência
```ts
// src/lib/share-link.ts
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
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] teste: `generateShareToken()` casa com `SHARE_TOKEN_REGEX` e 2 chamadas dão valores diferentes
- [x] teste: `computeExpiresAt("1h", new Date("2026-01-01T00:00:00.000Z"))` → `"2026-01-01T01:00:00.000Z"`; `"30d"` → `"2026-01-31T00:00:00.000Z"`
- [x] teste: `isShareLinkActive` true para data futura, false para passada
- [x] teste: `formatExpiresAt("2026-12-12T17:30:00.000Z")` contém `"12/12/2026"` e `"14:30"`
- [x] teste: `withToken("/a", null)` → `"/a"`; `withToken("/a", "x")` → `"/a?t=x"`; `withToken("/a?item=1", "x")` → `"/a?item=1&t=x"`
- [x] teste de `getShareUrl` em `app-url.test.ts`
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- Created `src/lib/share-link.ts` (durations, token, expiry, formatExpiresAt, withToken) + `share-link.test.ts` (5 tests).
- `app-url.ts`: getShareUrl + test. verify PASS.
