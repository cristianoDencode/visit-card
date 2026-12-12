---
title: Variáveis de ambiente no Next
keywords: env process.env NEXT_PUBLIC .env.local .env.example AUTH_SECRET DATABASE_URL vercel environment variables
---
- Arquivo local: `.env.local` (não vai pro git). Modelo: `.env.example` (vai pro git).
- No servidor: qualquer `process.env.X`.
- No navegador: só variáveis que começam com `NEXT_PUBLIC_` (são embutidas no build).
- Na Vercel: Project → Settings → Environment Variables. Depois de mudar, faça redeploy.
- Este projeto: `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`.
- Gerar segredo: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
