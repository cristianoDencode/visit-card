---
id: T-304
title: POST /api/auth/login
epic: E3-auth
agent: coder
depends: [T-303]
skill: nextjs-route-handler
estimate: S
---

# T-304 — Login

## Objetivo
Validar e-mail/senha e criar a sessão.

## Ler antes
- `src/app/api/auth/register/route.ts` (mesmo estilo)

## Arquivos
- criar: `src/app/api/auth/login/route.ts`

## Fluxo do POST
1. JSON + `loginSchema.safeParse` (400 se inválido).
2. `const user = await findUserByEmail(email)`.
3. Se `!user` OU `!(await verifyPassword(password, user.passwordHash))` →
   `fail(401, "INVALID_CREDENTIALS", "E-mail ou senha inválidos")` (MESMA mensagem nos dois casos).
4. `await createSession(user.id)`.
5. `return ok({ user: { id: user.id, email: user.email, createdAt: user.createdAt } })` — sem passwordHash.

## Teste manual
```bash
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs --reset
node .ai/scripts/api.mjs POST /api/auth/login email=ana@teste.com password=12345678   # 200
node .ai/scripts/api.mjs POST /api/auth/login email=ana@teste.com password=errada123  # 401
node .ai/scripts/dev-server.mjs stop
```
(Se o usuário não existir, crie antes com o register da T-303.)

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] 200 + cookie com credenciais certas
- [x] 401 `INVALID_CREDENTIALS` com senha errada e com e-mail inexistente (mesma mensagem)
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
Created `src/app/api/auth/login/route.ts` following the register route style: JSON guard + `loginSchema.safeParse` (400), `findUserByEmail` + `verifyPassword` with a single 401 `INVALID_CREDENTIALS` "E-mail ou senha inválidos" for both wrong password and unknown email, `createSession(user.id)`, and `ok({ user: { id, email, createdAt } })` without passwordHash. Manual tests: login OK → HTTP 200 + `vc_session` cookie in the jar; wrong password → 401; non-existent email → 401 (same message). verify.mjs → PASS. Dev server stopped. Note: api.mjs needed MSYS2_ARG_CONV_EXCL="*" in Git Bash (lesson already recorded).
