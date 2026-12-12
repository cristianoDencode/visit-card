---
id: T-802
title: Revisão de segurança e qualidade
epic: E8-qa
agent: reviewer
depends: [T-801, T-702]
skill: debugging
estimate: M
---

# T-802 — Review

## Objetivo
Rodar o checklist do reviewer em todo o código. Corrigir o que for pequeno; criar tarefas T-9XX para o resto.

## Ler antes
- `.ai/agents/reviewer.md`

## Passos
1. `node .ai/scripts/verify.mjs --build`
2. Para cada arquivo em `src/app/api/**/route.ts`: confira o checklist do reviewer.
3. `grep -rn "any" src --include=*.ts --include=*.tsx | grep -v "// ok" | head` → remova `any`.
4. `grep -rn "console.log" src | head` → remova.
5. Confirme que respostas nunca incluem `passwordHash`/`password_hash`:
   `grep -rn "password" src/app/api`.
6. Liste o que corrigiu e as tarefas criadas nas Notas de entrega.

## Verificação
```bash
node .ai/scripts/verify.mjs --build
```

## Critérios de aceite
- [x] Checklist do reviewer aplicado a todas as rotas
- [x] Problemas grandes viraram tarefas em `.ai/tasks/backlog/T-9XX-*.md`
- [x] `node .ai/scripts/verify.mjs --build` → PASS

## Notas de entrega

### Review - findings per checklist item
- [PASS] verify.mjs --build: PASS (typecheck | lint | test | build).
- [PASS] Private routes (/api/auth/me, /api/profile, /api/contacts, /api/contacts/[id], /api/contacts/reorder) call requireUser(); dashboard pages use requireUser + redirect('/login') (also dashboard/layout.tsx). logout is idempotent without auth: acceptable, it only clears the cookie.
- [PASS] PATCH/DELETE /api/contacts/[id] and reorder are scoped by profile_id (SQL: WHERE id = ? AND profile_id = ?).
- [PASS] SQL always uses ? placeholders (repositories users, profiles, contact-items); zero concatenation of input.
- [PASS] JSON responses use ok()/fail(); binary routes (qr, vcard) return new Response with explicit Content-Type (image/png, image/svg+xml, text/vcard) - intentional for images/.vcf; errors use fail().
- [PASS] No any (only the word inside test names), no console.log, secrets via process.env (AUTH_SECRET, DATABASE_URL); session cookie httpOnly + sameSite=lax + secure in production.
- [PASS] Responses never include passwordHash: mapUser excludes it, UserWithHash is used only inside login; login returns {id, email, createdAt}.
- [PASS] 'use client' only in components with client hooks; no Client Component imports src/server/* (imports only in route.ts).
- [FIXED] UI pt-BR: fixed the mixed-language error message in the QR route. Buttons are large on mobile (ui/Button.tsx: w-full min-h-12).

### Small fixes applied (this session, < 10 lines each)
- src/app/api/qr/[slug]/route.ts: 'Cartão not found' -> 'Cartão not found' (1 line).
- src/app/api/auth/login/route.ts: bcrypt compare now always runs against NONEXISTENT_USER_HASH -> equalize timing and prevent user enumeration (~6 lines).

### Problemas grande -> backlog tasks
- .ai/tasks/backlog/T-901-fix-session-revocation.md: logout does not revoke the JWT (it only deletes the cookie); a stolen token stays valid for 30 days. Needs a session table in the DB checked by readSessionUserId.
- .ai/tasks/backlog/T-902-fix-auth-rate-limit.md: no rate limit on login/register (brute force); needs a per-IP counter in SQLite + fail(429, 'RATE_LIMITED', ...).

### Commands
- node .ai/scripts/verify.mjs --build -> PASS (before and after the fixes)
- grep -rn 'any', grep -rn 'console.log', grep -rn 'password' src/app/api per the task; plus grep -rln 'use client' and grep '@/server' across app/components

Files touched: src/app/api/qr/[slug]/route.ts, src/app/api/auth/login/route.ts, .ai/tasks/backlog/T-901-fix-session-revocation.md, .ai/tasks/backlog/T-902-fix-auth-rate-limit.md.
