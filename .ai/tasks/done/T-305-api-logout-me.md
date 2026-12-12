---
id: T-305
title: POST /api/auth/logout e GET /api/auth/me
epic: E3-auth
agent: coder
depends: [T-304]
skill: nextjs-route-handler
estimate: S
---

# T-305 — Logout e "quem sou eu"

## Arquivos
- criar: `src/app/api/auth/logout/route.ts`, `src/app/api/auth/me/route.ts`

## Ler antes
- `src/app/api/auth/login/route.ts`

## Regras
- logout `POST`: `await deleteSession(); return ok({ ok: true });`
- me `GET`: `requireUser()` → null: `fail(401, "UNAUTHORIZED", "Faça login")`;
  senão `const profile = await getProfileByUserId(user.id); return ok({ user, profile });`

## Teste manual
```bash
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs POST /api/auth/login email=ana@teste.com password=12345678
node .ai/scripts/api.mjs GET /api/auth/me        # 200 com user e profile
node .ai/scripts/api.mjs POST /api/auth/logout   # 200
node .ai/scripts/api.mjs GET /api/auth/me        # 401
node .ai/scripts/dev-server.mjs stop
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `/api/auth/me` 200 logado, 401 deslogado
- [x] Logout apaga o cookie
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
Created src/app/api/auth/logout/route.ts (POST: deleteSession + ok({ok:true})).
Created src/app/api/auth/me/route.ts (GET: requireUser -> fail(401, "UNAUTHORIZED", "Faça login"); else getProfileByUserId + ok({user, profile})).
verify.mjs -> PASS. Manual: login 200, GET /api/auth/me 200 (user+profile), POST /api/auth/logout 200, GET /api/auth/me 401 (cookie erased).
Pitfall: Git Bash rewrote /api/... for api.mjs; fixed with MSYS_NO_PATHCONV=1 (lesson already recorded).
Server dev stopped at the end.
