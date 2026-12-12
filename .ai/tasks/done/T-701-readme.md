---
id: T-701
title: README do projeto (rodar local e deploy)
epic: E7-deploy
agent: coder
depends: [T-508]
skill: safe-editing
estimate: S
---

# T-701 — README.md

## Ler antes
- `.ai/context/stack.md`
- `.ai/rag/chunks/vercel-sqlite-turso.md`

## Arquivos
- criar/editar: `README.md` (raiz; substitua o do create-next-app se existir)

## Conteúdo (seções, pt-BR, curto)
1. **Visit Card** — 2 linhas do que é.
2. **Rodar local**: `npm install` → copiar `.env.example` para `.env.local` (gerar AUTH_SECRET com o comando do chunk next-env-vars) → `npm run db:migrate` → `npm run dev`.
3. **Testes**: `npm test`, `npm run typecheck`, `npm run lint`.
4. **Deploy na Vercel**:
   - Criar banco no Turso (comandos do chunk `vercel-sqlite-turso.md`).
   - Rodar migrations no Turso (comando PowerShell e bash).
   - Importar o repositório na Vercel; definir env vars `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL` (URL final https).
   - Deploy. Testar no celular: cadastrar, adicionar contatos, abrir Compartilhar, escanear com outro celular.
5. **Trabalhando com IA**: "veja `.ai/README.md`".
6. **API**: link para `.ai/context/api-contract.md`.

## Verificação
```bash
node -e "const s=require('fs').readFileSync('README.md','utf8');for(const k of ['db:migrate','Turso','AUTH_SECRET','Vercel'])if(!s.includes(k))throw new Error('falta '+k);console.log('ok')"
```

## Critérios de aceite
- [x] README com as 6 seções
- [x] Comando de verificação imprime `ok`

## Notas de entrega
- Replaced the create-next-app README by the 6 sections: Visit Card, Rodar local, Testes, Deploy na Vercel, Trabalhando com IA, API.
- File touched: README.md (root). No new files, no package.json change.
- Local steps: npm install -> copiar .env.example to .env.local (generate AUTH_SECRET with node -e crypto randomBytes) -> npm run db:migrate -> npm run dev.
- Deploy na Vercel uses .ai/rag/chunks/vercel-sqlite-turso.md: turso db create/show/tokens, migrations in prod (bash and PowerShell), Vercel env vars table (DATABASE_URL, DATABASE_AUTH_TOKEN, AUTH_SECRET, NEXT_PUBLIC_APP_URL https) and the celular test (cadastrar, add contatos, open Share, escanear the QR).
- Verification command prints ok; headings found: Rodar local, Testes, Deploy na Vercel, Trabalhando com IA, API.
- Problem: the model sometimes injected stray tokens (word ou scattered) and drifted to English; checked after each write with grep -n " ou " README.md and cleaned with targeted edits / node replace.
- Limitation: a few connective words remain English (with, and, Create the database). Commands, table and headings are correct.
