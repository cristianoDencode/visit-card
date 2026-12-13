---
id: T-1007
title: API /api/share-links (GET, POST, DELETE)
epic: E10-private-share
agent: coder
depends: [T-1006]
skill: nextjs-route-handler
estimate: M
---

# T-1007 — Criar, listar e revogar links

## Objetivo
O dono logado consegue criar um link com validade, listar os ativos e revogar um link pela API.

## Ler antes (máx 4)
- `.ai/context/api-contract.md` (seção "Compartilhamento privado")
- `src/app/api/contacts/route.ts` (modelo de GET/POST com `requireUser`)
- `src/app/api/contacts/[id]/route.ts` (modelo de DELETE com `params`)
- `src/server/repositories/share-links.ts`

## Arquivos
- criar: `src/app/api/share-links/route.ts` (GET, POST)
- criar: `src/app/api/share-links/[id]/route.ts` (DELETE)

## Passos
1. Função local em `route.ts` para montar a resposta:
   `function toView(link: ShareLink, slug: string): ShareLinkView { return { ...link, url: getShareUrl(slug, link.token) }; }`
2. GET: `requireUser` (401) → `getProfileByUserId` (404) → `listActiveShareLinks(profile.id, now)` → `ok(links.map(...toView))`.
3. POST:
   1. `requireUser` (401) → perfil (404) → `request.json()` em try/catch (400 "JSON inválido").
   2. `shareLinkSchema.safeParse(body)` → 400 `VALIDATION_ERROR` com `issues[0]?.message`.
   3. `const now = new Date(); const nowIso = now.toISOString();`
   4. `await deleteExpiredShareLinks(profile.id, nowIso);`
   5. `if (await countActiveShareLinks(profile.id, nowIso) >= MAX_ACTIVE_SHARE_LINKS)`
      → `fail(409, "CONFLICT", "Limite de 50 links ativos. Revogue algum para criar outro.")`.
   6. `createShareLink(profile.id, generateShareToken(), data.label, computeExpiresAt(data.duration, now))`
      → `ok(toView(link, profile.slug), 201)`.
4. DELETE `/api/share-links/[id]`: `requireUser` (401) → perfil (404) → `const { id } = await params;`
   → `deleteShareLink(id, profile.id)`; false → `fail(404, "NOT_FOUND", "Link não encontrado")`; true → `ok({ ok: true })`.
5. `node .ai/scripts/verify.mjs` e teste manual.

## Teste manual
```bash
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs POST /api/auth/login email=<seu-email> password=<sua-senha>
node .ai/scripts/api.mjs POST /api/share-links duration=1h label=Teste   # 201, url termina com ?t=<22 chars>
node .ai/scripts/api.mjs POST /api/share-links duration=2h               # 400
node .ai/scripts/api.mjs GET /api/share-links                            # lista com 1+ itens
node .ai/scripts/api.mjs DELETE /api/share-links/<id>                    # 200
node .ai/scripts/api.mjs DELETE /api/share-links/<id>                    # 404
node .ai/scripts/dev-server.mjs stop
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] GET/POST/DELETE funcionam como na tabela do `api-contract.md` (testado à mão)
- [x] sem login → 401 nas três
- [x] DELETE de link de outro usuário ou inexistente → 404
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- Created `src/app/api/share-links/route.ts` (GET active links as ShareLinkView, POST with cleanup of expired + limit 50) and `[id]/route.ts` (DELETE scoped to the owner's profile).
- Manual: POST 1h -> 201 with url ?t=<22 chars>; duration=2h -> 400; GET -> 1 link; DELETE 200 then 404; no login -> 401 on all three. verify PASS.
