---
id: T-301
title: Hash de senha e sessão JWT em cookie
epic: E3-auth
agent: coder
depends: [T-104]
skill: auth-session
estimate: S
---

# T-301 — src/server/password.ts e src/server/session.ts

## Objetivo
Funções de senha (bcryptjs) e de sessão (jose + cookie `vc_session`).

## Ler antes
- `.ai/skills/auth-session/SKILL.md` (o código está lá, copie)

## Arquivos
- criar: `src/server/password.ts`, `src/server/session.ts`

## Contrato
```ts
// password.ts
export async function hashPassword(plain: string): Promise<string>;
export async function verifyPassword(plain: string, hash: string): Promise<boolean>;
// session.ts
export async function createSession(userId: string): Promise<void>;
export async function readSessionUserId(): Promise<string | null>;
export async function deleteSession(): Promise<void>;
```

## Passos
1. Copie os dois blocos da skill `auth-session` (seções Senha e Sessão).
2. Ambos começam com `import "server-only";`.
3. `npx tsc --noEmit`. Se reclamar de tipos do bcryptjs: `npm i -D @types/bcryptjs`.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Contrato implementado
- [x] Cookie: httpOnly, sameSite lax, path "/", maxAge 30 dias, secure só em produção
- [x] `AUTH_SECRET` lido de `process.env` (erro claro se ausente ou < 32 chars)
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `src/server/password.ts` (bcryptjs: hash cost 10 + compare) and `src/server/session.ts` (jose HS256 JWT in cookie `vc_session`), both start with `import "server-only"`, copied from skill `auth-session`.
- Cookie: httpOnly, sameSite lax, path "/", maxAge 2592000s (30 dias), secure only when NODE_ENV=production. `key()` throws "AUTH_SECRET ausente ou curto (min 32)" if env var missing or shorter than 32.
- Commands: `npx tsc --noEmit` (clean), `node .ai/scripts/verify.mjs` -> PASS (typecheck/lint/test).
- Did NOT install `@types/bcryptjs`: bcryptjs 3.0.3 already ships its own types (see .ai/memory/lessons.md). No new packages added.
- Dependency T-104 already done; no blockers.
