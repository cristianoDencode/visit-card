---
id: T-002
title: Instalar dependências e ajustar scripts, tsconfig e eslint
epic: E0-setup
agent: coder
depends: [T-001]
skill: safe-editing
estimate: S
---

# T-002 — Dependências, scripts, tsconfig e eslint

## Objetivo
Instalar as bibliotecas do projeto e deixar `typecheck`, `lint` e `test` funcionando sem analisar `.ai/` e `.pi/`.

## Ler antes
- `.ai/context/stack.md`
- `package.json`, `tsconfig.json`, `eslint.config.mjs`

## Arquivos
- editar: `package.json`, `tsconfig.json`, `eslint.config.mjs`

## Passos
1. `npm i @libsql/client zod bcryptjs jose qrcode server-only`
2. `npm i -D vitest @types/qrcode`
3. Em `package.json` → `scripts`, garanta (mantenha `dev`, `build`, `start`, `lint` que já existem):
   ```json
   "typecheck": "tsc --noEmit",
   "test": "vitest run --passWithNoTests",
   "db:migrate": "node --env-file-if-exists=.env.local scripts/migrate.mjs"
   ```
   Valide o JSON: `node -e "JSON.parse(require('fs').readFileSync('package.json','utf8'))"`
4. Em `tsconfig.json`, no array `exclude`, adicione `".ai"`, `".pi"` e `"_tmp_app"` (mantenha `"node_modules"`).
5. Em `eslint.config.mjs`, faça o ESLint ignorar `.ai/**` e `.pi/**`:
   - se existir `globalIgnores([...])`, adicione `".ai/**"` e `".pi/**"` na lista;
   - senão, adicione um objeto `{ ignores: [".ai/**", ".pi/**"] }` no array exportado.
6. Rode `node .ai/scripts/verify.mjs`.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Dependências instaladas: @libsql/client, zod, bcryptjs, jose, qrcode, server-only (+ dev: vitest, @types/qrcode)
- [x] Scripts `typecheck`, `test`, `db:migrate` existem no package.json
- [x] `tsconfig.json` exclui `.ai` e `.pi`; ESLint ignora `.ai/**` e `.pi/**`
- [x] `node .ai/scripts/verify.mjs` imprime `VERIFY: PASS`

## Notas de entrega
- Deps installed: `@libsql/client`, `zod`, `bcryptjs`, `jose`, `qrcode`, `server-only`; dev: `@types/qrcode`, `vitest@^4.1.12`.
- Vitest 5.1.2 fail install (`ERESOLVE`: peer `@types/node ^22 || >=24` vs projeto `^20`); used `vitest@^4` (peer accepts `^20`). No `--force`, no `@types/node` bump.
- `package.json`: added `typecheck`, `test`, `db:migrate`; kept `dev`, `build`, `start`, `lint`. JSON validated with `node -e "JSON.parse(...)"`.
- `tsconfig.json`: `exclude` now `["node_modules", ".ai", ".pi", "_tmp_app"]`.
- `eslint.config.mjs`: added `".ai/**"` and `".pi/**"` to existing `globalIgnores([...])`.
- Verify: `node .ai/scripts/verify.mjs` → `VERIFY: PASS — typecheck:pass | lint:pass | test:pass`.
- Lesson added in `.ai/memory/lessons.md` about vitest/@types/node conflict.
- Note: `scripts/migrate.mjs` ainda não exist (created in a later task); `db:migrate` added per spec.
