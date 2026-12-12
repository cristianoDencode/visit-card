---
title: SQLite na Vercel (por que Turso)
keywords: vercel sqlite serverless filesystem read-only ephemeral turso libsql deploy production database banco produção
---
Funções da Vercel não têm disco persistente: um arquivo `.db` some ou é só-leitura.
Solução: Turso (SQLite gerenciado, protocolo libSQL). Mesmo SQL, mesmo client `@libsql/client`.
- Dev: `DATABASE_URL=file:./data/local.db`
- Prod: `DATABASE_URL=libsql://<nome>-<org>.turso.io`, `DATABASE_AUTH_TOKEN=<token>`
Setup Turso (humano faz, uma vez):
```bash
npm i -g @tursodatabase/cli   # ou: veja docs.turso.tech
turso auth login
turso db create visit-card
turso db show visit-card --url
turso db tokens create visit-card
```
Aplicar migrations em prod: `DATABASE_URL=... DATABASE_AUTH_TOKEN=... npm run db:migrate`
(PowerShell: `$env:DATABASE_URL="..."; $env:DATABASE_AUTH_TOKEN="..."; npm run db:migrate`).
Alternativa: integração Turso no marketplace da Vercel (cria as env vars sozinha).
