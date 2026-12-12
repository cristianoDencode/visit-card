---
name: debugging
description: Procedimento para consertar erros de TypeScript, lint, testes, build do Next ou runtime. Use quando um comando de verificação falhar 2 ou mais vezes.
---

# Debugging

1. Rode o comando e limite a saída: `npm run typecheck 2>&1 | head -40`.
2. Pegue o PRIMEIRO erro. Anote: arquivo, linha, mensagem.
3. `node .ai/scripts/rag.mjs "<trecho da mensagem>"` e veja `.ai/memory/lessons.md`.
4. Leia o arquivo na linha do erro (± 20 linhas).
5. Uma hipótese → uma mudança → roda de novo.
6. 3 hipóteses sem sucesso → bloqueie a tarefa (`task.mjs block`) com o erro exato.

## Tabela rápida
| Mensagem | Correção |
|---|---|
| `Property 'x' does not exist on type 'Promise<...>'` | faltou `await` (params, cookies, função async) |
| `needs useState... mark with "use client"` | adicione `"use client";` na 1ª linha do componente |
| `You're importing a component that imports server-only` | Client Component não pode importar `src/server/*`; use fetch na API |
| `Cannot find module '@/x'` | caminho errado ou arquivo não existe; confira `src/x.ts` |
| `Type 'undefined' is not assignable to type 'InValue'` (libsql) | troque `undefined` por `null` nos args |
| `SQLITE_ERROR: no such table` | rode `npm run db:migrate` |
| `AUTH_SECRET ausente` | crie `.env.local` a partir de `.env.example` |
| `Module not found: Can't resolve 'x'` | pacote não instalado: confira a tarefa; se ela listar, `npm i x` |
| `Hydration failed` | valor diferente server/client (Date.now, window) → mova para useEffect |
| ESLint `react/no-unescaped-entities` | troque `'` por `&apos;` ou use `{"'"}` |
