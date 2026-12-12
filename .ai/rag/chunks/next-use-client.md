---
title: Server Component vs Client Component ("use client")
keywords: use client server component useState useEffect onClick hooks server-only import client boundary hydration
---
- Padrão: Server Component (pode ser `async`, acessa banco, sem hooks).
- Precisa de `useState`, `useEffect`, eventos (`onClick`), `window`, `navigator` → `"use client";` na PRIMEIRA linha.
- Client Component NÃO pode importar arquivos com `import "server-only"` (src/server/*). Use `fetch("/api/...")`.
- Server Component pode renderizar Client Component e passar props serializáveis (string, number, objetos simples). Não passe funções.
- Erro "Hydration failed": algo renderiza diferente no server e client (Date, Math.random, window). Mova para `useEffect`.
