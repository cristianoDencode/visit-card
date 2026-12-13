# Arquitetura

## Visão geral
```
[Celular visitante] --QR--> /c/[slug] (Server Component, página pública)
                              |-- botão "Salvar contato" --> GET /api/vcard/[slug]          (text/vcard)
                              |-- botão telefone         --> GET /api/vcard/[slug]?item=<id>
                              |-- botão rede social      --> URL externa (href montado em lib/contact-types)

[Celular dono / PWA] --> /login, /register --> /dashboard (perfil) /dashboard/contacts /dashboard/share
                              |-- fetch --> /api/auth/*, /api/profile, /api/contacts, /api/qr/[slug]

Route Handlers (src/app/api/**/route.ts)
    -> valida entrada (zod, src/lib/validation.ts)
    -> lê sessão (src/server/session.ts)
    -> chama repositório (src/server/repositories/*.ts)
    -> repositório usa db (src/server/db.ts, @libsql/client, SQL puro)
```

## Camadas (de dentro para fora). Regra: uma camada só importa as de DENTRO.
1. `src/lib/` — funções PURAS (sem banco, sem cookies). Testáveis. Podem ser usadas no client.
   `contact-types.ts`, `vcard.ts`, `validation.ts`, `slug.ts`, `http.ts`
2. `src/server/` — só servidor. Começa com `import "server-only";`
   `db.ts`, `password.ts`, `session.ts`, `auth.ts` (requireUser), `repositories/*.ts`
3. `src/app/api/` — Route Handlers REST. Finos: validar → chamar server → responder.
4. `src/app/` (páginas) e `src/components/` — UI.
   Server Components podem chamar `src/server/*` direto.
   Client Components (`"use client"`) só chamam a API via `fetch`.

## Estrutura de pastas (alvo)
```
db/migrations/001_init.sql
scripts/migrate.mjs
scripts/gen-icons.mjs
public/sw.js
public/icons/icon.svg, icon-192.png, icon-512.png, apple-touch-icon.png
src/
  app/
    layout.tsx  page.tsx  globals.css  manifest.ts
    login/page.tsx   register/page.tsx
    dashboard/layout.tsx  dashboard/page.tsx
    dashboard/contacts/page.tsx  dashboard/share/page.tsx
    c/[slug]/page.tsx  c/[slug]/not-found.tsx
    api/auth/register/route.ts  api/auth/login/route.ts
    api/auth/logout/route.ts    api/auth/me/route.ts
    api/profile/route.ts
    api/contacts/route.ts  api/contacts/[id]/route.ts  api/contacts/reorder/route.ts
    api/public/[slug]/route.ts  api/vcard/[slug]/route.ts  api/qr/[slug]/route.ts
  components/
    ui/Button.tsx ui/Input.tsx ui/Card.tsx
    AuthForm.tsx ProfileForm.tsx ContactList.tsx ContactForm.tsx
    PublicContactButton.tsx SharePanel.tsx RegisterSW.tsx LogoutButton.tsx
  lib/   (puro)
  server/ (server-only)
```

## Banco (IMPORTANTE)
- A Vercel NÃO guarda arquivos: um `.db` em disco é apagado a cada deploy/execução.
- Por isso usamos `@libsql/client` (SQLite compatível):
  - Dev: `DATABASE_URL=file:./data/local.db` (arquivo SQLite local)
  - Produção: `DATABASE_URL=libsql://<db>.turso.io` + `DATABASE_AUTH_TOKEN` (Turso = SQLite gerenciado)
- O código é o MESMO nos dois casos. SQL puro, sem ORM.
- Migrations: arquivos `db/migrations/NNN_nome.sql`, aplicados por `npm run db:migrate`.

## Autenticação
- Senha com `bcryptjs` (hash custo 10).
- Sessão = JWT assinado com `jose` (HS256, `AUTH_SECRET`), cookie `vc_session`, httpOnly, sameSite lax,
  secure em produção, 30 dias.
- Proteção: `src/app/dashboard/layout.tsx` chama `getCurrentUser()`; se null → `redirect("/login")`.
- APIs privadas chamam `requireUser()` → se não logado responde 401.
- NÃO usamos middleware/proxy (evita diferenças entre versões do Next).

## PWA
- `src/app/manifest.ts` (Next gera `/manifest.webmanifest`).
- `public/sw.js` registrado por `src/components/RegisterSW.tsx` (só em produção).
- Estratégia: network-first para páginas; cache-first para `/icons/*` e `/_next/static/*`; nunca cacheia `/api/auth/*`.

## Cartão privado com links temporários (E10)
```
Dono: /dashboard/share
   |-- "Quem pode ver": Público | Só com link  --> PUT /api/profile/visibility
   |-- (privado) gerar link 1h/24h/7d/30d      --> POST /api/share-links  -> url /c/<slug>?t=<token>
   |-- QR do link                              --> GET /api/share-links/:id/qr
   |-- lista de links ativos + revogar         --> GET /api/share-links, DELETE /api/share-links/:id

Visitante: /c/<slug>?t=<token>
   -> getCardAccess(slug, token)  (src/server/card-access.ts)
        not_found -> notFound()
        denied    -> tela "Cartão privado ou link expirado" (sem nome, sem dados)
        ok        -> cartão; links internos levam o token junto (withToken em src/lib/share-link.ts)
                     via token -> <ShareViewBeacon> faz POST /api/share-links/view (conta 1 acesso)
```
- `getCardAccess` decide: público → ok; privado → token válido (tabela `share_links`) OU dono logado → ok; senão denied.
- As 3 rotas públicas (`/api/public`, `/api/vcard`, `/api/qr`) e a página (inclusive `generateMetadata`) usam `getCardAccess`.
  Nunca chame `getPublicCardBySlug` direto em rota pública.
- O token só vai na query. `Referrer-Policy: strict-origin-when-cross-origin` impede que ele vaze para sites externos.
- `public/sw.js` não guarda em cache páginas `/c/*` com `?t=` nem `/api/*` com `?t=` (senão o cartão abriria offline depois de expirar).
- Limite conhecido: quem abriu o link pode salvar o vCard ou tirar print. A validade controla o ACESSO à página, não a cópia.
