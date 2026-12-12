---
id: T-404
title: PUT /api/contacts/reorder
epic: E4-api
agent: coder
depends: [T-403]
skill: nextjs-route-handler
estimate: S
---

# T-404 — Reordenar contatos

## Ler antes
- `src/app/api/contacts/route.ts`

## Arquivos
- criar: `src/app/api/contacts/reorder/route.ts`

## Regras
- `PUT`: requireUser (401) → perfil (404) → JSON + `reorderSchema` (400).
- Conferir que os ids enviados são exatamente os ids do usuário:
  ```ts
  const current = await listContactItems(profile.id);
  const currentIds = new Set(current.map((i) => i.id));
  const same = ids.length === current.length && ids.every((id) => currentIds.has(id));
  if (!same) return fail(400, "VALIDATION_ERROR", "Lista de ids não confere");
  ```
- `ok(await reorderContactItems(profile.id, ids))`.
- Obs.: a pasta `reorder` fica ao lado de `[id]`. O Next prioriza a rota estática `reorder`.

## Teste manual
```bash
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs POST /api/auth/login email=ana@teste.com password=12345678
node .ai/scripts/api.mjs GET /api/contacts
node .ai/scripts/api.mjs PUT /api/contacts/reorder 'ids:=["<id2>","<id1>"]'
node .ai/scripts/dev-server.mjs stop
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Ordem nova refletida em `position` (0..n-1)
- [x] Lista com id estranho/faltando → 400
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `src/app/api/contacts/reorder/route.ts` with `PUT`: requireUser (401) → profile (404) → JSON/`reorderSchema` (400) → ids must match exactly the user's current ids (Set + length) → `ok(await reorderContactItems(profile.id, ids))`.
- Verification: `node .ai/scripts/verify.mjs` → PASS (typecheck, lint, testes).
- Manual test: login ana@teste.com, created a 2nd contact, PUT reorder [id2,id1] → positions 0/1; GET confirmed new order; PUT with id unknown → 400 VALIDATION_ERROR "Lista de ids não confere".
- Note: in Git Bash, export `MSYS2_ARG_CONV_EXCL='*'` before calling api.mjs, otherwise `/api/...` gets rewritten to `C:/Program Files/Git/api/...` and reports a false "não conectou" (already in lessons.md).
