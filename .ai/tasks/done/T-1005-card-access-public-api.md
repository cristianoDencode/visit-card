---
id: T-1005
title: getCardAccess + /api/public com token
epic: E10-private-share
agent: coder
depends: [T-1004]
skill: nextjs-route-handler
estimate: M
---

# T-1005 — Regra única de acesso ao cartão

## Objetivo
Existe `getCardAccess(slug, token)` em `src/server/card-access.ts`, o ÚNICO lugar que decide se um
cartão pode ser visto. `GET /api/public/:slug` passa a usar essa função e aceita `?t=<token>`.

## Ler antes (máx 4)
- `.ai/context/architecture.md` (seção "Cartão privado com links temporários")
- `.ai/rag/chunks/private-share-links.md`
- `src/app/api/public/[slug]/route.ts`
- `src/server/session.ts` (só a função `readSessionUserId`)

## Arquivos
- criar: `src/server/card-access.ts`
- editar: `src/app/api/public/[slug]/route.ts`

## Passos
1. Crie `src/server/card-access.ts` com o código abaixo.
2. Na rota `/api/public/[slug]`: leia `const token = new URL(request.url).searchParams.get("t");`
   (renomeie `_request` para `request`), chame `getCardAccess(slug, token)`;
   se `access.status !== "ok"` → `fail(404, "NOT_FOUND", "Cartão não encontrado")`; senão `ok(access.card)`.
3. `node .ai/scripts/verify.mjs`.
4. Teste manual (abaixo).

## Código de referência
```ts
import "server-only";
import type { Profile, PublicCard } from "@/lib/types";
import { SHARE_TOKEN_REGEX } from "@/lib/share-link";
import { getProfileBySlug, getPublicCardBySlug } from "@/server/repositories/profiles";
import { isShareTokenValid } from "@/server/repositories/share-links";
import { readSessionUserId } from "@/server/session";

export type CardAccess =
  | { status: "ok"; card: PublicCard; via: "public" | "token" | "owner" }
  | { status: "denied" }
  | { status: "not_found" };

async function privateVia(profile: Profile, token: string | null): Promise<"token" | "owner" | null> {
  if (token && SHARE_TOKEN_REGEX.test(token)) {
    if (await isShareTokenValid(profile.id, token, new Date().toISOString())) return "token";
  }
  const userId = await readSessionUserId();
  return userId === profile.userId ? "owner" : null;
}

export async function getCardAccess(slug: string, token: string | null): Promise<CardAccess> {
  const profile = await getProfileBySlug(slug.toLowerCase());
  if (!profile) return { status: "not_found" };

  let via: "public" | "token" | "owner" = "public";
  if (profile.visibility === "private") {
    const found = await privateVia(profile, token);
    if (!found) return { status: "denied" };
    via = found;
  }

  const card = await getPublicCardBySlug(profile.slug);
  if (!card) return { status: "not_found" };
  return { status: "ok", card, via };
}
```

## Teste manual
```bash
npm run db:migrate
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs GET /api/public/<seu-slug>      # 200 (perfil ainda é público)
# Torne o perfil privado direto no banco (a rota de visibilidade é da T-1008):
node --input-type=module -e "import {createClient} from '@libsql/client'; const db=createClient({url:'file:./data/local.db'}); const r=await db.execute({sql:'UPDATE profiles SET visibility=? WHERE slug=?',args:['private','<seu-slug>']}); console.log(r.rowsAffected)"
node .ai/scripts/api.mjs --reset                         # apaga o cookie salvo (fica sem login)
node .ai/scripts/api.mjs GET /api/public/<seu-slug>      # 404
node .ai/scripts/api.mjs GET "/api/public/<seu-slug>?t=AAAAAAAAAAAAAAAAAAAAAA"  # 404 (token não existe)
# volte para público no fim (mesmo comando trocando 'private' por 'public'; deve imprimir 1)
node .ai/scripts/dev-server.mjs stop
```
Git-Bash: se `/api/...` virar caminho do Windows, rode `export MSYS2_ARG_CONV_EXCL='*'` antes.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `src/server/card-access.ts` exporta `getCardAccess` e o tipo `CardAccess`
- [x] `/api/public/:slug` usa `getCardAccess` (não chama mais `getPublicCardBySlug` direto)
- [x] perfil público → 200; perfil privado sem token e sem login → 404 (testado à mão)
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- Created `src/server/card-access.ts` (getCardAccess + CardAccess, via public|token|owner).
- `/api/public/[slug]` uses getCardAccess and reads `?t=`.
- Manual (dev server, user e-dez): public 200; private + owner cookie 200; private anon 404; private + unknown token 404; back to public 200.
- Note: on Windows, api.mjs prints a harmless libuv 'Assertion failed ... async.c' line on exit.
