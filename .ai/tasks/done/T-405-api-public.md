---
id: T-405
title: GET /api/public/[slug]
epic: E4-api
agent: coder
depends: [T-107, T-305]
skill: nextjs-route-handler
estimate: S
---

# T-405 — Cartão público em JSON

## Arquivos
- criar: `src/app/api/public/[slug]/route.ts`

## Regras
- Sem login.
- `const { slug } = await params;` → `getPublicCardBySlug(slug)` → null: `fail(404, "NOT_FOUND", "Cartão não encontrado")`.
- `ok(card)`.

## Teste manual
```bash
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs --reset
node .ai/scripts/api.mjs GET /api/public/ana-silva     # 200 (use o slug que existir)
node .ai/scripts/api.mjs GET /api/public/nao-existe    # 404
node .ai/scripts/dev-server.mjs stop
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] 200 com `{ slug, displayName, headline, items }` sem login
- [x] 404 para slug inexistente
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `src/app/api/public/[slug]/route.ts`: GET, no login; `await params` -> `getPublicCardBySlug(slug)` -> `ok(card)` or `fail(404, "NOT_FOUND", "Cartão não encontrado")`. Pattern copied from `src/app/api/contacts/[id]/route.ts`.
- Manual: GET /api/public/ana-silva-2 (slug existente da BD) -> HTTP 200 `{ data: { slug, displayName, headline, items } }`; GET /api/public/nao-existe -> HTTP 404 NOT_FOUND. No cookies needed.
- Git Bash: export `MSYS2_ARG_CONV_EXCL="*"` before api.mjs (already in lessons.md), otherwise `/api/...` becomes `C:/Program Files/Git/api/...` (fake "não conectou").
- `node .ai/scripts/verify.mjs` -> PASS. Dev server stopped at the end.
