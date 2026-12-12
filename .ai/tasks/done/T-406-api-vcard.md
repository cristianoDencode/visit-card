---
id: T-406
title: GET /api/vcard/[slug] (baixar contato)
epic: E4-api
agent: coder
depends: [T-405, T-206]
skill: vcard-contacts
estimate: S
---

# T-406 — vCard para "Adicionar contato"

## Ler antes
- `.ai/skills/vcard-contacts/SKILL.md` (seção Resposta HTTP)
- `src/lib/vcard.ts`

## Arquivos
- criar: `src/app/api/vcard/[slug]/route.ts`

## Fluxo do GET
1. `const { slug } = await params;` → `getPublicCardBySlug(slug)` → null: 404 (JSON via `fail`).
2. `const itemId = new URL(request.url).searchParams.get("item");`
3. Se `itemId`: `items = card.items.filter((i) => i.id === itemId)`; vazio → 404 "Contato não encontrado".
   Senão: `items = card.items`.
4. `const vcf = buildVCard({ displayName: card.displayName, headline: card.headline, items, cardUrl: itemId ? undefined : getCardUrl(card.slug) });`
5. Retorne `new Response(vcf, { headers: { "Content-Type": "text/vcard; charset=utf-8", "Content-Disposition": `attachment; filename="${card.slug}.vcf"`, "Cache-Control": "no-store" } })`.

## Teste manual
```bash
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs GET /api/vcard/ana-silva --raw
node .ai/scripts/api.mjs GET "/api/vcard/ana-silva?item=<id-de-um-telefone>" --raw
node .ai/scripts/dev-server.mjs stop
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Content-Type `text/vcard; charset=utf-8` e Content-Disposition com `<slug>.vcf`
- [x] `?item=<id>` gera vCard só com nome + aquele item
- [x] 404 para slug/item inexistente
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega

- Repara `src/app/api/vcard/[slug]/route.ts` (already existed with syntax errors: missing `)` in two `fail` calls); restruc item filter exactly as the task flow (404 "Contato não encontrado" only when `?item=` given and not found).
- File touched: `src/app/api/vcard/[slug]/route.ts` (only one).
- Manual tests (DB has `ana-design`, not `ana-silva`):
  - `MSYS_NO_PATHCONV=1 node .ai/scripts/api.mjs GET /api/vcard/ana-design --raw` → 200, `text/vcard; charset=utf-8`, `attachment; filename="ana-design.vcf"`, NOTE with card URL.
  - `GET "/api/vcard/ana-design?item=efcb4885-..."` → vCard only with name + that item, no NOTE.
  - bad `?item=` → 404 "Contato não encontrado"; `/api/vcard/ana-silva` → 404 "Cartão não encontrado".
- `node .ai/scripts/verify.mjs` → PASS.
- Gotcha: Git-Bash converts arg `/api/...` to a Windows path; prefix `MSYS_NO_PATHCONV=1` when calling api.mjs.
