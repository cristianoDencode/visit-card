---
id: T-003
title: Configurar Vitest, .env.example e pasta data
epic: E0-setup
agent: coder
depends: [T-002]
skill: testing-vitest
estimate: S
---

# T-003 — Vitest, variáveis de ambiente e pasta data

## Objetivo
Ter testes rodando com alias `@/`, um `.env.example` documentado e o `.env.local` de desenvolvimento.

## Ler antes
- `.ai/skills/testing-vitest/SKILL.md`
- `.ai/context/stack.md` (seção Variáveis de ambiente)

## Arquivos
- criar: `vitest.config.ts`, `.env.example`, `data/.gitkeep`, `src/lib/sanity.test.ts`
- criar via comando: `.env.local`

## Passos
1. Crie `vitest.config.ts` exatamente como na skill `testing-vitest`.
2. Crie `.env.example`:
   ```
   DATABASE_URL=file:./data/local.db
   DATABASE_AUTH_TOKEN=
   AUTH_SECRET=troque-por-uma-string-aleatoria-de-32-caracteres-ou-mais
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```
3. Crie `data/.gitkeep` vazio.
4. Crie o `.env.local` com segredo aleatório (o harness bloqueia write direto em .env, use o comando):
   ```bash
   node -e "const fs=require('fs');const c=require('crypto');let s=fs.readFileSync('.env.example','utf8').replace(/AUTH_SECRET=.*/,'AUTH_SECRET='+c.randomBytes(32).toString('hex'));if(!fs.existsSync('.env.local'))fs.writeFileSync('.env.local',s);console.log('ok')"
   ```
5. Crie `src/lib/sanity.test.ts`:
   ```ts
   import { describe, it, expect } from "vitest";
   describe("sanity", () => {
     it("vitest funciona", () => {
       expect(1 + 1).toBe(2);
     });
   });
   ```
6. `npm test` deve mostrar 1 teste passando.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `npm test` roda 1 teste e passa
- [x] `.env.example` existe com as 4 variáveis
- [x] `.env.local` existe com AUTH_SECRET de 64 caracteres hex (e NÃO está no git: `git check-ignore .env.local` imprime o nome)
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `vitest.config.ts` copied verbatim from the skill `testing-vitest` (alias `@/` -> src).
- Created `.env.example` with the 4 variables; `data/.gitkeep` empty; `src/lib/sanity.test.ts` with the sanity test.
- Created `.env.local` via the node command (AUTH_SECRET = 64 hex chars, randomBytes(32)).
- `git check-ignore .env.local` -> `.env.local` (ignored OK); hex length verified = 64.
- `npm test` -> 1 file / 1 test passed. `node .ai/scripts/verify.mjs` -> PASS.
- Note: vitest prints a warning about ESM syntax in `vitest.config.ts` (configLoader native); harmless, config kept exactly as the skill defines it.
