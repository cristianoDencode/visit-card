---
id: T-103
title: Cliente do banco (src/server/db.ts)
epic: E1-banco
agent: coder
depends: [T-102]
skill: sqlite-repository
estimate: S
---

# T-103 — src/server/db.ts

## Objetivo
Um único ponto de acesso ao banco, usado por todos os repositórios.

## Ler antes
- `.ai/skills/sqlite-repository/SKILL.md`

## Arquivos
- criar: `src/server/db.ts`

## Passos
1. Crie `src/server/db.ts` com:
   - `import "server-only";` na 1ª linha
   - `getDb(): Client` (singleton, igual à skill)
   - `isUniqueError(e: unknown): boolean` (igual à skill)
2. `npx tsc --noEmit`.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `src/server/db.ts` exporta `getDb` e `isUniqueError`
- [x] 1ª linha é `import "server-only";`
- [x] Usa `process.env.DATABASE_URL` com fallback `file:./data/local.db` e `DATABASE_AUTH_TOKEN || undefined`
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
Created `src/server/db.ts` following exactly the `sqlite-repository` skill: singleton `client` + `getDb(): Client` via `createClient` with `process.env.DATABASE_URL ?? "file:./data/local.db"` and `authToken: process.env.DATABASE_AUTH_TOKEN || undefined`, plus `isUniqueError(e: unknown): boolean` (Error message contains "UNIQUE"). File and `src/server/` were new. Commands: `npx tsc --noEmit` -> clean; `node .ai/scripts/verify.mjs` -> PASS (typecheck/lint/test). No problems.
