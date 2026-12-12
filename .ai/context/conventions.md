# Convenções de código

## Geral
- TypeScript estrito. Sem `any`. Prefira `type` a `interface`.
- Arquivos: componentes React em `PascalCase.tsx`; resto em `kebab-case.ts`.
- Funções pequenas (< 40 linhas). Nomes em inglês, claros: `getProfileBySlug`, não `getP`.
- Import com alias: `import { db } from "@/server/db";`
- Sem comentários óbvios. Comente só o "porquê".
- IDs: `crypto.randomUUID()`. Datas: ISO string (`new Date().toISOString()`).

## Formato da API REST
- Sucesso: `{ "data": <qualquer> }` com status 200/201.
- Erro: `{ "error": { "code": "STRING_CODE", "message": "texto legível" } }`.
- Use SEMPRE os helpers de `src/lib/http.ts`: `ok(data, status?)` e `fail(status, code, message)`.
- Códigos: 400 `VALIDATION_ERROR`, 401 `UNAUTHORIZED`, 403 `FORBIDDEN`, 404 `NOT_FOUND`,
  409 `CONFLICT`, 500 `INTERNAL_ERROR`.

## Route Handler (padrão)
1. `requireUser()` se for privado.
2. `await request.json()` dentro de try → `schema.safeParse(body)` → se falhar `fail(400, "VALIDATION_ERROR", ...)`.
3. Chamar repositório.
4. `return ok(resultado)`.
Veja `.ai/templates/code/route-handler.ts.txt` e a skill `nextjs-route-handler`.

## Next.js — pegadinhas (versões 15+)
- `params` é Promise: `{ params }: { params: Promise<{ slug: string }> }` → `const { slug } = await params;`
- `cookies()` é async: `const store = await cookies();`
- `searchParams` em páginas também é Promise.
- Componente com `useState`, `useEffect`, `onClick` → precisa `"use client";` na 1ª linha.
- Server Component NÃO usa hooks.

## Banco
- SQL puro com parâmetros `?`. NUNCA concatenar string de entrada no SQL.
- Colunas `snake_case` no banco; propriedades `camelCase` no TS. Converta no repositório (função `mapRow`).

## Testes
- Arquivo ao lado: `src/lib/vcard.ts` → `src/lib/vcard.test.ts`.
- Teste funções puras de `src/lib`. Não teste o Next em si.

## UI
- Mobile-first. Botões grandes (min-h-12), texto legível, `w-full` no celular.
- Tailwind direto nas classes. Sem bibliotecas de UI.
- Textos da interface em pt-BR.
