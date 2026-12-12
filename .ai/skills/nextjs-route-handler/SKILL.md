---
name: nextjs-route-handler
description: Criar endpoints REST no Next.js App Router (src/app/api/**/route.ts) com validação zod, sessão e respostas padronizadas ok/fail. Use em qualquer tarefa de API.
---

# Route Handlers (API REST)

Template completo: `.ai/templates/code/route-handler.ts.txt`.

## Regras
- Arquivo: `src/app/api/<caminho>/route.ts`. Exporte funções com nome do método: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`.
- Parâmetros dinâmicos são **Promise** (Next 15+):
```ts
type Ctx = { params: Promise<{ id: string }> };
export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
}
```
- Query string: `const url = new URL(request.url); const item = url.searchParams.get("item");`
- Respostas: SEMPRE `ok(data, status?)` / `fail(status, code, message)` de `@/lib/http`.
- Privado: `const user = await requireUser(); if (!user) return fail(401, "UNAUTHORIZED", "Faça login");`
  (`requireUser` vem de `@/server/auth` e retorna `User | null`).
- Body:
```ts
let body: unknown;
try { body = await request.json(); } catch { return fail(400, "VALIDATION_ERROR", "JSON inválido"); }
const parsed = someSchema.safeParse(body);
if (!parsed.success) return fail(400, "VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Dados inválidos");
```
- Resposta não-JSON (vCard, SVG):
```ts
return new Response(text, { headers: { "Content-Type": "text/vcard; charset=utf-8" } });
```
- Rotas que leem banco/cookies são dinâmicas automaticamente. Se precisar: `export const dynamic = "force-dynamic";`
- Runtime Node (padrão). NÃO use `export const runtime = "edge"` (bcryptjs/libsql preferem Node).

## Testar manualmente
```bash
node .ai/scripts/dev-server.mjs start          # sobe o Next em background (não trava a sessão)
node .ai/scripts/api.mjs POST /api/auth/register email=t@t.com password=12345678 displayName="Teste"
node .ai/scripts/api.mjs GET /api/auth/me       # cookie do login é reaproveitado
node .ai/scripts/api.mjs PUT /api/contacts/reorder 'ids:=["a","b"]'   # := envia JSON cru
node .ai/scripts/dev-server.mjs logs           # ver erro do servidor
node .ai/scripts/dev-server.mjs stop           # SEMPRE pare no fim da tarefa
```
