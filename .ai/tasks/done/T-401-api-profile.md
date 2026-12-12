---
id: T-401
title: GET e PUT /api/profile
epic: E4-api
agent: coder
depends: [T-305]
skill: nextjs-route-handler
estimate: S
---

# T-401 — Perfil do usuário logado

## Ler antes
- `.ai/context/api-contract.md` (Perfil)
- `src/app/api/auth/me/route.ts`

## Arquivos
- criar: `src/app/api/profile/route.ts`

## Regras
- Ambos: `requireUser()` → 401; `getProfileByUserId(user.id)` → null: 404 NOT_FOUND "Perfil não encontrado".
- `GET`: `ok(profile)`.
- `PUT`: JSON + `profileSchema.safeParse` (400);
  `if (await isSlugTaken(data.slug, profile.id)) return fail(409, "CONFLICT", "Este link já está em uso");`
  `updateProfile(profile.id, data)` → `ok(updated)`. Capture `isUniqueError` → 409.

## Teste manual
```bash
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs POST /api/auth/login email=ana@teste.com password=12345678
node .ai/scripts/api.mjs GET /api/profile
node .ai/scripts/api.mjs PUT /api/profile displayName="Ana S." headline="Designer" slug=ana-design   # 200
node .ai/scripts/api.mjs PUT /api/profile displayName="Ana" headline="" slug="A B"                  # 400
node .ai/scripts/dev-server.mjs stop
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] GET 200 logado / 401 deslogado
- [x] PUT valida, retorna 409 se slug de outro perfil, 200 com perfil atualizado
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
Notes (codger, T-401):
- Created `src/app/api/profile/route.ts` (GET + PUT) following the skill nextjs-route-handler and the pattern of `auth/me` / `auth/register`.
- GET: requireUser -> 401 UNAUTHORIZED; getProfileByUserId null -> 404 NOT_FOUND "Perfil non find"; else ok(profile).
- PUT: bad JSON -> 400; profileSchema.safeParse -> 400 (first issue message); isSlugTaken(data.slug, profile.id) -> 409 CONFLICT; updateProfile -> ok(updated); catch isUniqueError -> 409; updated null -> 404.
- Manual tests OK: login 200; GET 200; PUT slug ana-design 200 (perfil atualizado); PUT slug "A B" 400; GET deslogado 401; PUT (bob) slug taken by another profile 409.
- verify.mjs PASS (typecheck/lint/test). Dev server stopped at the end.
- Gotcha: Git Bash rewrites "/api/..." args; used `export MSYS2_ARG_CONV_EXCL="*"` (lesson already in .ai/memory/lessons.md).
