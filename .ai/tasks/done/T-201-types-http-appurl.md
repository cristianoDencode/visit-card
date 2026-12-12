---
id: T-201
title: Tipos do domínio, helpers HTTP e URL do app
epic: E2-lib
agent: coder
depends: [T-003]
skill: nextjs-route-handler
estimate: S
---

# T-201 — src/lib/types.ts, src/lib/http.ts, src/lib/app-url.ts

## Objetivo
Tipos compartilhados, helpers `ok`/`fail` para respostas da API e função que devolve a URL pública do app.

## Ler antes
- `.ai/context/data-model.md` (seção Tipos TypeScript)
- `.ai/templates/code/http.ts.txt`

## Arquivos
- criar: `src/lib/types.ts`, `src/lib/http.ts`, `src/lib/app-url.ts`, `src/lib/app-url.test.ts`

## Passos
1. `src/lib/types.ts`: copie EXATAMENTE o bloco "Tipos TypeScript" de `data-model.md`
   (inclui `CONTACT_TYPE_IDS` como `as const` e `ContactType` derivado dele).
2. `src/lib/http.ts`: copie `.ai/templates/code/http.ts.txt` (sem a linha de comentário do caminho).
3. `src/lib/app-url.ts`:
   ```ts
   export function getAppUrl(): string {
     const explicit = process.env.NEXT_PUBLIC_APP_URL;
     if (explicit) return explicit.replace(/\/+$/, "");
     const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
     if (vercel) return `https://${vercel}`;
     return "http://localhost:3000";
   }

   export function getCardUrl(slug: string): string {
     return `${getAppUrl()}/c/${slug}`;
   }
   ```
4. `src/lib/app-url.test.ts`: teste que
   - com `NEXT_PUBLIC_APP_URL="https://x.com/"` → `getCardUrl("ana")` é `"https://x.com/c/ana"`
   - sem variáveis → `getAppUrl()` é `"http://localhost:3000"`
   (use `vi.stubEnv` / `vi.unstubAllEnvs` do vitest; em `beforeEach` stub `NEXT_PUBLIC_APP_URL`, `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL` com `""`).
5. Apague `src/lib/sanity.test.ts` (não é mais necessário).

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `types.ts` exporta `CONTACT_TYPE_IDS`, `ContactType`, `User`, `Profile`, `ContactItem`, `PublicCard`
- [x] `http.ts` exporta `ok` e `fail`
- [x] `app-url.ts` exporta `getAppUrl` e `getCardUrl`; testes passam
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `src/lib/types.ts`: exact copy of the "Tipos TypeScript" block of `.ai/context/data-model.md` (`CONTACT_TYPE_IDS` as const + derived `ContactType`).
- Created `src/lib/http.ts`: copy of `.ai/templates/code/http.ts.txt` without the path comment line.
- Created `src/lib/app-url.ts` with `getAppUrl` (env priority: `NEXT_PUBLIC_APP_URL` -> trim trailing `/`; `VERCEL_PROJECT_PRODUCTION_URL`/`VERCEL_URL`; fallback `http://localhost:3000`) and `getCardUrl`.
- Created `src/lib/app-url.test.ts`: 2 tests using `vi.stubEnv`/`vi.unstubAllEnvs` in `beforeEach`/`afterEach`.
- Deleted `src/lib/sanity.test.ts` (step 5).
- Commands: `rm src/lib/sanity.test.ts`; `node .ai/scripts/verify.mjs` -> PASS (typecheck/lint/test); `npx vitest run` -> 2/2 passed.
- No problems; verification passed on first attempt.
