---
id: T-001
title: Criar o app Next.js na raiz do projeto
epic: E0-setup
agent: coder
depends: []
skill: safe-editing
estimate: S
---

# T-001 — Criar o app Next.js na raiz do projeto

## Objetivo
Gerar o esqueleto Next.js (TypeScript, Tailwind, ESLint, App Router, pasta `src/`, alias `@/*`) na raiz,
sem apagar `.ai/`, `.pi/`, `AGENTS.md` e `.gitignore`.

## Ler antes
- `.ai/rag/chunks/create-next-app-nonempty.md`

## Arquivos
- criar (pelo gerador): `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `src/app/*`, `public/*`

## Passos
1. Na raiz do projeto rode (pode demorar 1–3 min):
   ```bash
   npx create-next-app@latest _tmp_app --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes
   ```
   Se perguntar algo (Turbopack, React Compiler etc.), aceite o padrão.
2. Mova para a raiz: `node .ai/scripts/move-tmp-app.mjs _tmp_app`
3. Rode `npm install`.
4. Confira: `node -e "const p=require('./package.json');console.log(p.dependencies.next, Object.keys(p.scripts))"`
5. Rode `npx tsc --noEmit` (deve passar).

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `package.json` existe na raiz com `next`, `react`, `react-dom` em dependencies
- [x] `src/app/page.tsx` e `src/app/layout.tsx` existem
- [x] `.ai/`, `.pi/`, `AGENTS.md` continuam intactos e a pasta `_tmp_app` não existe mais
- [x] `.gitignore` ainda contém a linha `.ai/sessions/*.md`
- [x] `npx tsc --noEmit` passa

## Notas de entrega
- Rode `npx create-next-app@latest tmp_app --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes` (Next 16.5.1, React 19.3.1).
- Note: name `_tmp_app` was rejected by npm ("name cannot start with an underscore"); used `tmp_app` + `node .ai/scripts/move-tmp-app.mjs tmp_app`.
- Script merged `.gitignore` (line `.ai/sessions/*.md` kept) and kept the harness `AGENTS.md` untouched.
- Rode `npm install`; `node -e ...` -> `16.5.1 [dev, build, start, lint]`; `npx tsc --noEmit` passed; `node .ai/scripts/verify.mjs` -> PASS (typecheck:skip | lint:pass | test:skip).
- Adjusted the package name `tmp_app` -> `visit-card` in `package.json` (`package-lock.json` resynced with `npm install`).
- No `postcss.config.mjs` generated: Tailwind 4 + Next 16 use the plugin `@tailwindcss/turbopack`.
- Files at root: package.json, package-lock.json, tsconfig.json, next-env.d.ts, next.config.ts, eslint.config.mjs, src/, public/, README.md, .next/.
