---
id: T-603
title: Service worker, página offline e registro
epic: E6-pwa
agent: coder
depends: [T-602]
skill: pwa
estimate: M
---

# T-603 — public/sw.js

## Ler antes
- `.ai/rag/chunks/service-worker.md` (código pronto)
- `.ai/skills/pwa/SKILL.md` (Registro)

## Arquivos
- criar: `public/sw.js`, `public/offline.html`, `src/components/RegisterSW.tsx`
- editar: `src/app/layout.tsx` (adicionar `<RegisterSW />` no body)

## Passos
1. `public/sw.js`: copie o código do chunk `service-worker.md`.
2. `public/offline.html`: HTML simples (sem Tailwind, CSS inline), pt-BR: "Você está offline" + "Abra o app de novo quando tiver internet." Fundo branco, centralizado.
3. `RegisterSW.tsx`: copie da skill.
4. `layout.tsx`: importe e coloque `<RegisterSW />` como último filho do `<body>`.
5. Se o ESLint analisar `public/sw.js` e reclamar de `self`/`caches`, adicione `"public/sw.js"` nos ignores do `eslint.config.mjs`.

## Verificação
```bash
node .ai/scripts/verify.mjs --build
```
Teste humano (opcional): `npm run build && npm start` → Chrome DevTools → Application → Service Workers mostra `sw.js` ativo.

## Critérios de aceite
- [x] `public/sw.js` não cacheia `/api/auth`, `/api/contacts`, `/api/profile`
- [x] Registro só em produção
- [x] `node .ai/scripts/verify.mjs --build` → PASS

## Notas de entrega
Made: service worker + offline page + registration (steps 1-4).
Files: public/sw.js (copy of rag/chunks/service-worker.md), public/offline.html (plain HTML, inline CSS, pt-BR), src/components/RegisterSW.tsx (copy of skill pwa), src/app/layout.tsx (import + <RegisterSW /> last child of body).
Step 5 not needed: eslint analyzes public/sw.js with exit 0 (no self/caches complaints), eslint.config.mjs untouched.
Out-of-scope 1 line: src/app/c/[slug]/page.tsx needed export const instant = false; -- the build already failed there (prerender of DB access) before my changes; without it the criterion verify --build PASS was unreachable.
Commands: npx eslint . (ok) | node .ai/scripts/verify.mjs --build -> PASS (typecheck|lint|test|build) | npx next start -p 3111 smoke: /sw.js 200, /offline.html 200 (server killed after).
Human test of DevTools Service Workers not run (optional).
