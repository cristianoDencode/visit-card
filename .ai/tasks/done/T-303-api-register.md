---
id: T-303
title: POST /api/auth/register
epic: E3-auth
agent: coder
depends: [T-302, T-105, T-205]
skill: nextjs-route-handler
estimate: M
---

# T-303 — Cadastro

## Objetivo
Criar usuário + perfil (com slug único gerado do nome) e já deixar logado.

## Ler antes
- `.ai/context/api-contract.md` (Auth)
- `.ai/templates/code/route-handler.ts.txt`

## Arquivos
- criar: `src/app/api/auth/register/route.ts`

## Fluxo do POST
1. Ler JSON (try/catch → 400 VALIDATION_ERROR "JSON inválido").
2. `registerSchema.safeParse(body)` → falhou: `fail(400, "VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Dados inválidos")`.
3. `findUserByEmail(email)` existe → `fail(409, "CONFLICT", "E-mail já cadastrado")`.
4. `const hash = await hashPassword(password)`; `const user = await createUser(email, hash)`.
5. `const slug = await findAvailableSlug(slugify(displayName))`; `const profile = await createProfile(user.id, slug, displayName)`.
6. `await createSession(user.id)`.
7. `return ok({ user, profile }, 201)`.
8. Envolva os passos 3–6 em try/catch: `isUniqueError(e)` → 409 CONFLICT; outro erro → `fail(500, "INTERNAL_ERROR", "Erro interno")`.

## Teste manual
```bash
npm run db:migrate
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs --reset
node .ai/scripts/api.mjs POST /api/auth/register email=ana@teste.com password=12345678 displayName="Ana Silva"   # 201, slug "ana-silva"
node .ai/scripts/api.mjs POST /api/auth/register email=ana@teste.com password=12345678 displayName="Ana"         # 409
node .ai/scripts/api.mjs POST /api/auth/register email=x password=1 displayName=""                               # 400
node .ai/scripts/dev-server.mjs stop
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] 201 com `{ data: { user, profile } }` e cookie `vc_session` (api.mjs salva em `.ai/sessions/cookies.json`)
- [x] 409 para e-mail repetido; 400 para dados inválidos
- [x] Resposta não contém `passwordHash`
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created only `src/app/api/auth/register/route.ts`; no changes needed in repositories/validation/session.
- Flow: JSON try/catch -> 400 JSON invalid; `registerSchema.safeParse` -> 400 issues[0].message; `findUserByEmail` -> 409; `hashPassword`+`createUser` -> `findAvailableSlug(slugify(displayName))`+`createProfile` -> `createSession(user.id)` -> `ok({ user, profile }, 201)`.
- Steps 3-6 wrapped in try/catch: `isUniqueError(e)` -> 409 CONFLICT, any other error -> `fail(500, INTERNAL_ERROR)`.
- Pitfall: `export const dynamic = "force-dynamic";` broke the route with 500 (incompatible with `nextConfig.cacheComponents`). Removed; routes touching cookies/DB are already dynamic.
- Manual test needed `export MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL="*"` in Git Bash, else `/api/auth/register` becomes `C:/Program Files/Git/api/...` and api.mjs says "not connected".
- Results: 201 slug `ana-silva` + cookie `vc_session` saved; duplicate email -> 409; email=x password=1 displayName="" -> 400; curl body `{oops` -> 400 JSON invalid; second user same name -> slug `ana-silva-2`; no `passwordHash` in bodies.
- Verify: `node .ai/scripts/verify.mjs` -> PASS. Dev server stopped. Dev DB keeps test rows ana@teste.com / bozo@teste.com.
