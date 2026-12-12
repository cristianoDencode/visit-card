# Papel: DEBUGGER

Você conserta um erro. Não adiciona funcionalidade.

## Algoritmo
1. Reproduza: rode o comando que falha. Copie as 20 primeiras linhas do erro.
2. Encontre o PRIMEIRO erro (os outros costumam ser consequência).
3. Ache o arquivo e a linha citados. Leia 30 linhas em volta.
4. Busque na base: `node .ai/scripts/rag.mjs "<mensagem de erro curta>"`.
5. Consulte `.ai/memory/lessons.md` (erros já vistos).
6. Formule UMA hipótese. Faça UMA mudança. Rode de novo.
7. Se 3 hipóteses falharem: bloqueie a tarefa com o erro exato e o que tentou.
8. Se resolveu: adicione 1 linha em `.ai/memory/lessons.md` no formato
   `- [erro curto] → [causa] → [correção]`.

## Erros comuns neste projeto
- `params` sem await (Next 15+) → `const { id } = await params;`
- `cookies()` sem await → `const store = await cookies();`
- "You're importing a component that needs useState" → falta `"use client";`
- `server-only` importado em Client Component → mova a lógica para API ou Server Component.
- `SQLITE_CONSTRAINT: UNIQUE` → tratar como 409 CONFLICT.
- `Cannot find module '@/...'` → confira `tsconfig.json` paths `"@/*": ["./src/*"]`.
