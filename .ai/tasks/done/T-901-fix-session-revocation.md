---
id: T-901
title: Logout deve revogar JWT sessions (denylist in DB)
epic: E8-qa
agent: coder
depends: [T-802]
skill: auth-session
estimate: M
---

# T-901 — Session revocation

## Objetivo
`POST /api/auth/logout` apenas clears the cookie (`deleteSession` in `src/server/session.ts`).
Stolen JWT remains valid for 30 days. Implement server-side revocation:
store the session ID (or jti + expiry) in the database and validate it on `readSessionUserId`.

## Ler antes (max 4)
- `.ai/context/architecture.md`
- `src/server/session.ts`
- `src/server/db.ts`
- `.ai/skills/auth-session/SKILL.md`

## Arquivos
- edit: `src/server/session.ts`
- create: `src/server/repositories/sessions.ts` (+ migration for the table in `src/server/db.ts`)

## Passos
1. Create table `sessions (id, user_id, created_at, expires_at)` and put a `jti` claim in the JWT.
2. `createSession` saves the session ID in the DB; `readSessionUserId` checks it (`WHERE id = ?`).
3. `deleteSession` deletes the DB row (in addition to the cookie).
4. Run `node .ai/scripts/verify.mjs`.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Criteria de acceptance
- [x] After logout, the old token returns 401 on `/api/auth/me`
- [x] Sessions do not outlive the DB state (revocation table checked on every request)
- [x] `node .ai/scripts/verify.mjs` passes

## Notas de entrega
- Migration `db/migrations/002_sessions.sql`: table `sessions (id, user_id REFERENCES users ON DELETE CASCADE, created_at, expires_at)`; applied with `npm run db:migrate`.
- New `src/server/repositories/sessions.ts`: `createSessionRow`, `findSessionUserId`, `deleteSessionRow` (pure SQL, style of `users.ts`).
- `src/server/session.ts`: `createSession` makes `sessionId = crypto.randomUUID()`, puts it in the JWT as `jti` and inserts the DB row; private `readClaims()` (cookie + `jwtVerify`) requires `sub` and `jti`; `readSessionUserId` returns the id only when `findSessionUserId(jti) === sub` (check on every request); `deleteSession` deletes the DB row and the cookie. No route handlers changed (signatures kept).
- Verified: `node .ai/scripts/verify.mjs` PASS (typecheck | lint | test) and `npm run smoke` PASS (14/14).
- End-to-end on the dev server: register 201 -> `/api/auth/me` 200 -> logout 200 -> OLD token reused 401 (UNAUTHORIZED) -> login again 200 + `/api/auth/me` 200.
- Side effect (expected): tokens issued before this change have no `jti` and are rejected; users must log in again after deploy.
- Deploy note: run `npm run db:migrate` (Vercel/Turso) before shipping, otherwise the private routes break.
