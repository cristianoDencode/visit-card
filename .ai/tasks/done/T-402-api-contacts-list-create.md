---
id: T-402
title: GET e POST /api/contacts
epic: E4-api
agent: coder
depends: [T-401, T-106]
skill: nextjs-route-handler
estimate: S
---

# T-402 — Listar e criar contatos

## Ler antes
- `.ai/templates/code/route-handler.ts.txt`
- `src/app/api/profile/route.ts`

## Arquivos
- criar: `src/app/api/contacts/route.ts`

## Regras
- Ambos: `requireUser()` → 401; perfil do usuário → 404 se não existir.
- `GET`: `ok(await listContactItems(profile.id))`.
- `POST`: JSON + `contactSchema.safeParse` (400); limite de 30 itens: se `list.length >= 30` →
  `fail(400, "LIMIT_REACHED", "Limite de 30 contatos")`; senão `ok(await createContactItem(profile.id, parsed.data), 201)`.

## Teste manual
```bash
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs POST /api/auth/login email=ana@teste.com password=12345678
node .ai/scripts/api.mjs POST /api/contacts type=phone label=Celular value="(21) 99999-8888"   # 201, value 5521999998888
node .ai/scripts/api.mjs POST /api/contacts type=instagram value=@ana.silva                   # 201, value ana.silva
node .ai/scripts/api.mjs POST /api/contacts type=email value=errado                           # 400
node .ai/scripts/api.mjs GET /api/contacts                                                    # lista com position 0,1
node .ai/scripts/dev-server.mjs stop
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] POST normaliza valor e retorna 201; inválido → 400
- [x] GET retorna itens ordenados por position
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `src/app/api/contacts/route.ts` (GET + POST) copying patterns from `.ai/templates/code/route-handler.ts.txt` and `src/app/api/profile/route.ts`.
- GET: requireUser → 401; profile missing → 404; `ok(await listContactItems(profile.id))` (SQL já orders by position).
- POST: bad JSON → 400; `contactSchema.safeParse` fails → 400; `list.length >= 30` → `fail(400, "LIMIT_REACHED", "Limite de 30 contatos")`; else `ok(await createContactItem(profile.id, parsed.data), 201)`.
- Manual test all OK: phone 201 (value 5521999998888), instagram 201 (ana.silva), email=errado 400, GET positions 0,1.
- `node .ai/scripts/verify.mjs` → PASS (typecheck + lint + tests).
- Env quirk (not project bug): Git Bash rewrites args starting with `/api/...` (MSYS path conversion) causing "não conectou" in api.mjs; workaround: `export MSYS2_ARG_CONV_EXCL="*"`.
