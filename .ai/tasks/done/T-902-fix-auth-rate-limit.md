---
id: T-902
title: Rate limit login/register (brute force)
epic: E8-qa
agent: coder
depends: [T-802]
skill: nextjs-route-handler
estimate: M
---

# T-902 — Rate limit on auth

## Objetivo
`/api/auth/login` and `/api/auth/register` accept unlimited requests, enabling
online brute force. Add a request-per-IP limit (e.g. 5 attempts per 15 min)
returning `fail(429, "RATE_LIMITED", ...)` using a counter in SQLite.

## Ler antes (max 4)
- `src/app/api/auth/login/route.ts`
- `src/app/api/auth/register/route.ts`
- `src/server/db.ts`
- `.ai/skills/nextjs-route-handler/SKILL.md`

## Arquivos
- edit: `src/app/api/auth/login/route.ts`
- edit: `src/app/api/auth/register/route.ts`
- create: `src/server/repositories/rate-limits.ts`

## Passos
1. Table `rate_limits (key, attempts, first_at)`; SQL uses `?` placeholders only.
2. Helper `tooManyAttempts(key)` in the repository; `key` = client IP (header `x-forwarded-for`).
3. Call it at the start of the two routes; if exceeded → `fail(429, "RATE_LIMITED", "Too many attempts")`.
4. Reset counter on successful login/registration.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Criteria de acceptance
- [x] 6th attempt within 15 min returns 429
- [x] Successful login resets the counter
- [x] `node .ai/scripts/verify.mjs` passes

## Notas de entrega
- New `src/server/repositories/rate-limits.ts`: table `rate_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, first_at TEXT NOT NULL)`, created lazily with `CREATE TABLE IF NOT EXISTS` (flag `tableEnsured`) because the task did not list a migration file; SQL uses `?` only.
- `tooManyAttempts(key)`: deletes rows older than the 15 min window (`first_at < cutoff`), counts the current request, returns true when `attempts >= MAX_ATTEMPTS` (5) => 6th attempt inside the window is 429.
- `resetAttempts(key)`: `DELETE FROM rate_limits WHERE key = ?`.
- `src/app/api/auth/login/route.ts` and `src/app/api/auth/register/route.ts`: local `clientIp(request)` reads header `x-forwarded-for` (first value, fallback `unknown`); check at the very start of POST returns `fail(429, "RATE_LIMITED", "Too many attempts")`; on success `resetAttempts` right after `createSession`.
- Manual check on the dev server (IP `203.0.113.7`): attempts 1-5 -> 401, attempt 6 -> 429. With IP `203.0.113.9`: register 201 (resets) -> 4 fails + 1 login 200 (resets) -> 5 fails 401 -> 6th 429.
- Verified: `node .ai/scripts/verify.mjs` PASS (typecheck | lint | test). Test data (`rl-test@test.com` user + rows in `rate_limits`) removed from `data/local.db` and dev server stopped.
- Deploy note: `rate_limits` is created on first auth request, so no `npm run db:migrate` needed; behind a proxy without `x-forwarded-for` all clients share the key `unknown` (limit is global in that case).
