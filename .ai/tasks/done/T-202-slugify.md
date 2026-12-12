---
id: T-202
title: Função slugify com testes
epic: E2-lib
agent: coder
depends: [T-201]
skill: testing-vitest
estimate: S
---

# T-202 — src/lib/slug.ts

## Objetivo
Converter nome em slug de URL e validar slug.

## Ler antes
- `.ai/rag/chunks/slugify.md`

## Arquivos
- criar: `src/lib/slug.ts`, `src/lib/slug.test.ts`

## Contrato
```ts
export const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;
export function slugify(input: string): string;      // "João da Silva" -> "joao-da-silva"; resultado < 3 chars -> "card"
export function isValidSlug(slug: string): boolean;  // SLUG_REGEX.test(slug)
```

## Passos
1. Implemente usando o código do chunk `slugify.md` + a regra "< 3 chars → card".
2. Testes (1 `it` cada):
   - `slugify("João da Silva")` → `"joao-da-silva"`
   - `slugify("  Ana   Maria!! ")` → `"ana-maria"`
   - `slugify("Zé")` → `"card"` (resultado "ze" tem 2 chars)
   - `slugify("a".repeat(60)).length` ≤ 40
   - `isValidSlug("ana-maria")` true; `isValidSlug("-ana")` false; `isValidSlug("ab")` false; `isValidSlug("Ana")` false

## Verificação
```bash
npx vitest run src/lib/slug.test.ts
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Todos os casos acima testados e passando
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `src/lib/slug.ts`: `SLUG_REGEX`, `slugify` (NFD + remove combining marks U+0300-U+036F, lowercase, `[^a-z0-9]+ -> -`, trim, slice(0,40) + trim trailing dash, result < 3 chars -> `card`), `isValidSlug`.
- Created `src/lib/slug.test.ts`: 9 it cases — the 4 slugify ones, the 4 isValidSlug ones and 1 extra asserting that every slugify output (incl. fallback) matches SLUG_REGEX.
- Commands: `npx vitest run src/lib/slug.test.ts` -> 9/9 pass; `node .ai/scripts/verify.mjs` -> PASS (typecheck/lint/test).
- Detail: cut to 40 chars BEFORE trimming the trailing dash; otherwise a 40-char slice can end in `-` and stop matching SLUG_REGEX (its max length is also 40).
- Pre-existing warning (not touched): `vitest.config.ts` loads ESM syntax as CommonJS (`configLoader: native`).
