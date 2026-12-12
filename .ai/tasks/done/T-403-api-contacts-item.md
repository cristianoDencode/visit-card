---
id: T-403
title: PATCH e DELETE /api/contacts/[id]
epic: E4-api
agent: coder
depends: [T-402]
skill: nextjs-route-handler
estimate: S
---

# T-403 — Editar e apagar contato

## Ler antes
- `.ai/templates/code/route-handler.ts.txt` (este template É esta rota; adapte nomes se precisar)

## Arquivos
- criar: `src/app/api/contacts/[id]/route.ts`

## Regras
- `params` é Promise: `{ params }: { params: Promise<{ id: string }> }` → `const { id } = await params;`
- PATCH usa `contactSchema` (objeto completo, igual ao POST).
- Item de outro usuário → 404 (o repositório filtra por profile_id).

## Teste manual
```bash
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs POST /api/auth/login email=ana@teste.com password=12345678
node .ai/scripts/api.mjs GET /api/contacts                                     # pegue um id
node .ai/scripts/api.mjs PATCH /api/contacts/<id> type=phone label=Trabalho value="21 3333-4444"
node .ai/scripts/api.mjs DELETE /api/contacts/<id>                             # 200
node .ai/scripts/api.mjs DELETE /api/contacts/<id>                             # 404
node .ai/scripts/dev-server.mjs stop
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] PATCH 200 / 400 / 404; DELETE 200 / 404
- [x] Sem login → 401
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `src/app/api/contacts/[id]/route.ts` from the route-handler template, using `contactSchema` (full object, as required) + `updateContactItem`/`deleteContactItem` (already in repositories from T-402).
`params: Promise<{ id: string }>` awaited; item of another user -> 404 (SQL filters by profile_id).
Manual tests (dev-server + api.mjs): PATCH 200 (updated item), PATCH invalid -> 400, DELETE 200, DELETE again -> 404, PATCH/DELETE without login -> 401.
Tip: in Git Bash (Windows) export MSYS_NO_PATHCONV=1 before api.mjs, otherwise /api/... args are path-converted and api.mjs wrongly says "não conectou".
Commands: node .ai/scripts/dev-server.mjs start|stop; node .ai/scripts/verify.mjs -> PASS (typecheck/lint/test).
