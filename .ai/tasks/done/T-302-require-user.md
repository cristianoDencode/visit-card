---
id: T-302
title: requireUser (usuário logado atual)
epic: E3-auth
agent: coder
depends: [T-301]
skill: auth-session
estimate: S
---

# T-302 — src/server/auth.ts

## Objetivo
Uma função que retorna o usuário logado (ou null), usada por APIs privadas e pelo dashboard.

## Ler antes
- `.ai/skills/auth-session/SKILL.md` (seção requireUser)

## Arquivos
- criar: `src/server/auth.ts`

## Código
```ts
import "server-only";
import type { User } from "@/lib/types";
import { readSessionUserId } from "@/server/session";
import { findUserById } from "@/server/repositories/users";

export async function requireUser(): Promise<User | null> {
  const id = await readSessionUserId();
  if (!id) return null;
  return findUserById(id);
}
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `requireUser` exportada
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `src/server/auth.ts` exactly as the task code block: `requireUser(): Promise<User | null>` reads the session user id with `readSessionUserId()` and loads the record with `findUserById(id)`; returns `null` without a valid session.
- File starts with `import "server-only"`; type `User` from `@/lib/types`; no `any`, no lint disables, no TODOs.
- Dependencies already existed (T-300/T-301): `src/server/session.ts` -> `readSessionUserId`, `src/server/repositories/users.ts` -> `findUserById`, `src/lib/types.ts` -> `User`.
- Commands: `node .ai/scripts/task.mjs status`, `node .ai/scripts/verify.mjs` -> PASS (typecheck:pass | lint:pass | test:pass).
- No extra files created, no refactors, no problems encountered.
