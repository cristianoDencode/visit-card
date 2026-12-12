---
id: T-503
title: Layout protegido do dashboard com navegação e sair
epic: E5-ui
agent: coder
depends: [T-502]
skill: auth-session
estimate: S
---

# T-503 — dashboard/layout.tsx

## Ler antes
- `.ai/skills/auth-session/SKILL.md` (Proteger páginas)
- `.ai/rag/chunks/next-redirect-notfound.md`

## Arquivos
- criar: `src/app/dashboard/layout.tsx`, `src/components/LogoutButton.tsx`, `src/app/dashboard/page.tsx` (provisório)

## Passos
1. `layout.tsx` (Server Component, async):
   - `const user = await requireUser(); if (!user) redirect("/login");`
   - Header com e-mail do usuário (texto pequeno) e `<LogoutButton />`.
   - Nav fixa no rodapé (mobile) com 3 links (`next/link`): "Perfil" `/dashboard`, "Contatos" `/dashboard/contacts`, "Compartilhar" `/dashboard/share`.
     Classes: `fixed bottom-0 inset-x-0 grid grid-cols-3 border-t bg-white` e cada link `min-h-14 flex items-center justify-center text-sm`.
   - `<main className="mx-auto w-full max-w-md px-4 pt-4 pb-24">{children}</main>`
2. `LogoutButton.tsx` ("use client"): `POST /api/auth/logout` → `router.push("/login"); router.refresh();`. Texto "Sair".
3. `dashboard/page.tsx` provisório: `<h1>Perfil</h1>` (a T-504 substitui).

## Teste manual
Deslogado, abrir /dashboard → vai para /login. Logado → mostra layout. "Sair" volta para /login.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] /dashboard redireciona para /login sem sessão
- [x] Nav com 3 links e botão Sair funcionando
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created: src/app/dashboard/layout.tsx (Server Component async: requireUser + redirect to /login; header with user email + LogoutButton; fixed nav with 3 Link from "next/link"; main with pb-24).
- Created: src/components/LogoutButton.tsx ("use client": fetch POST /api/auth/logout then router.push /login + refresh; button text "Sair").
- Created: src/app/dashboard/page.tsx provisional: <h1>Perfil</h1> (T-504 will replace).
- Needed export const instant = false in layout: cacheComponents is true, so cookies() at layout top level blocks prerender and next build fails; the error message itself suggests this flag.
- Verified: node .ai/scripts/verify.mjs -> PASS; npx next build -> ok (/dashboard listed as dynamic).
- Manual with dev server + curl: no cookie GET /dashboard -> 307 Location /login; with signed JWT cookie -> email, 3 nav links and Sair render; POST /api/auth/logout -> 200 + Set-Cookie clearing vc_session.
- /dashboard/contacts and /dashboard/share do not exist yet (later tasks); links match the task spec.
