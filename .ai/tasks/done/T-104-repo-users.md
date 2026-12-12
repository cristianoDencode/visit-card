---
id: T-104
title: Repositório de usuários
epic: E1-banco
agent: coder
depends: [T-103, T-201]
skill: sqlite-repository
estimate: S
---

# T-104 — src/server/repositories/users.ts

## Objetivo
Criar e buscar usuários no banco.

## Ler antes
- `.ai/templates/code/repository.ts.txt` (é exatamente este arquivo)
- `src/lib/types.ts`

## Arquivos
- criar: `src/server/repositories/users.ts`

## Contrato
```ts
export type UserWithHash = User & { passwordHash: string };
export async function findUserByEmail(email: string): Promise<UserWithHash | null>;
export async function findUserById(id: string): Promise<User | null>;
export async function createUser(email: string, passwordHash: string): Promise<User>;
```

## Passos
1. Copie o template `repository.ts.txt` para `src/server/repositories/users.ts` (remova o comentário da 1ª linha;
   a 1ª linha do arquivo deve ser `import "server-only";`). Exporte o tipo `UserWithHash`.
2. `npx tsc --noEmit`.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] As 3 funções e o tipo `UserWithHash` exportados
- [x] SQL só com `?` e `args`
- [x] `findUserById` NUNCA retorna `passwordHash`
- [x]  `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
Copied the template `.ai/templates/code/repository.ts.txt` to `src/server/repositories/users.ts`, removing the comment on the 1st line (1st line of the file is `import "server-only";`) and exporting the type `UserWithHash`. In `findUserById`, replaced `SELECT *` with `SELECT id, email, created_at` so `password_hash` never leaves the DB (double protection with `mapUser`).
File: `src/server/repositories/users.ts` (new).
Commands: `npx tsc --noEmit` (clean); `node .ai/scripts/verify.mjs` -> VERIFY: PASS (typecheck/lint/test).
No problems.
