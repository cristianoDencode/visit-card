---
id: T-702
title: Build de produção limpo
epic: E7-deploy
agent: debugger
depends: [T-604, T-506]
skill: debugging
estimate: M
---

# T-702 — `next build` sem erros nem warnings graves

## Objetivo
Garantir que o deploy na Vercel vai passar.

## Ler antes
- `.ai/skills/debugging/SKILL.md`

## Passos
1. `node .ai/scripts/verify.mjs --build`.
2. Se falhar: corrija UM erro por vez (skill debugging). Não adicione funcionalidades.
3. Avisos sobre páginas que usam cookies e viram dinâmicas são normais.
4. Confirme que nenhum arquivo de `src/components` com `"use client"` importa `@/server/*`:
   `grep -rl "use client" src/components | xargs grep -l "@/server" || echo "ok: nenhum"`

## Verificação
```bash
node .ai/scripts/verify.mjs --build
```

## Critérios de aceite
- [x] `node .ai/scripts/verify.mjs --build` → PASS
- [x] Nenhum Client Component importa `@/server/*`

## Notas de entrega
- **Result: the build was already green — nothing had to be fixed.** No file in `src/` was touched (the debugger role adds no new feature).
- `node .ai/scripts/verify.mjs --build` → `VERIFY: PASS — typecheck:pass | lint:pass | test:pass | build:pass`.
- `npx next build` (Next.js 16.5.1, Turbopack): `Compiled successfully in 585ms`, TypeScript clean in 1514ms, `Generating static pages (18/18)`, page optimization finalized — zero error and zero serious warning (step 3: the dynamic-page notices are normal; none appeared).
- 18 routes in the report: static `○` (`/`, `/_not-found`, `/login`, `/register`, `/manifest.webmanifest`), partial prerender `◐` (`/c/[slug]`), dynamic `ƒ` (`/api/auth/*`, `/api/contacts`, `/api/contacts/[id]`, `/api/contacts/reorder`, `/api/profile`, `/api/public/[slug]`, `/api/qr/[slug]`, `/api/vcard/[slug]`, `/dashboard*`).
- Criterion 2 — checked with the exact task command and then broadened:
  - `grep -rl "use client" src/components | xargs grep -l "@/server"` → `ok: none`
  - `grep -rl "use client" src --include=*.tsx --include=*.ts | xargs grep -l "@/server"` → `ok: none (entire src)`
- RAG consulted (step 4 of the debugger algorithm): `node .ai/scripts/rag.mjs "build warning server-only client component"` → chunk `next-use-client.md` (rule of the client boundary, already respected in this codebase).
- No error appeared in this session, so no new line was added to `.ai/memory/lessons.md`.
