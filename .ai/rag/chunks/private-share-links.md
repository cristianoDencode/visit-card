---
title: Cartão privado e links temporários com token
keywords: privado private visibility share link token expira validade expires_at t query getCardAccess withToken share_links revogar denied 404 qr link temporário view_count
---
- Perfil tem `visibility` `"public" | "private"`. Privado: `/c/<slug>` só abre com `?t=<token>` válido ou para o dono logado.
- Acesso SEMPRE por `getCardAccess(slug, token)` (`src/server/card-access.ts`), que retorna
  `{ status: "ok", card, via: "public" | "token" | "owner" } | { status: "denied" } | { status: "not_found" }`.
- Ler o token numa rota: `const token = new URL(request.url).searchParams.get("t");`
- Ler o token na página: `searchParams: Promise<{ t?: string | string[] }>` → `const t = typeof sp.t === "string" ? sp.t : null;`
- Repassar o token para links internos: `withToken("/api/vcard/slug", token)` → `/api/vcard/slug?t=...`;
  `withToken("/api/vcard/slug?item=1", token)` → `...?item=1&t=...`. Token null → href igual.
- Link ativo: `expires_at > new Date().toISOString()` (strings ISO UTC comparam certo).
- Rota pública com status != "ok" → `fail(404, "NOT_FOUND", "Cartão não encontrado")`.
- Token: 22 chars base64url (`SHARE_TOKEN_REGEX = /^[A-Za-z0-9_-]{22}$/`). Teste com regex antes de ir ao banco.
