---
id: T-1006
title: /api/vcard e /api/qr com token
epic: E10-private-share
agent: coder
depends: [T-1005]
skill: nextjs-route-handler
estimate: M
---

# T-1006 — vCard e QR respeitam cartão privado

## Objetivo
`GET /api/vcard/:slug` e `GET /api/qr/:slug` usam `getCardAccess` e aceitam `?t=<token>`.
Cartão privado sem acesso → 404. QR de cartão privado nunca é cacheado como público.

## Ler antes (máx 4)
- `.ai/rag/chunks/private-share-links.md`
- `src/server/card-access.ts`
- `src/app/api/vcard/[slug]/route.ts`
- `src/app/api/qr/[slug]/route.ts`

## Arquivos
- editar: `src/app/api/vcard/[slug]/route.ts`
- editar: `src/app/api/qr/[slug]/route.ts`

## Passos
1. vCard:
   - `const search = new URL(request.url).searchParams; const token = search.get("t");`
   - troque `getPublicCardBySlug(slug)` por `const access = await getCardAccess(slug, token);`
     `if (access.status !== "ok") return fail(404, "NOT_FOUND", "Cartão não encontrado");`
     `const card = access.card;`
   - `itemId = search.get("item")` (mesma lógica de antes).
   - `cardUrl`: `itemId ? undefined : access.via === "token" && token ? getShareUrl(card.slug, token) : getCardUrl(card.slug)`.
   - remova o import de `getPublicCardBySlug`.
2. QR:
   - mesma troca: `token = search.get("t")`, `getCardAccess(slug, token)`, 404 se não ok, `card = access.card`.
   - o QR SEM `pix` continua codificando `getCardUrl(card.slug)` (o dono usa o QR do link, que é outra rota).
   - cache: `let cacheControl = access.via === "public" ? "public, max-age=3600" : "private, no-store";`
     (o ramo `pix` continua forçando `"no-store"`).
   - no PNG adicione o header `"Cache-Control": cacheControl`.
3. `node .ai/scripts/verify.mjs`.

## Teste manual
Mesmo preparo da T-1005 (perfil privado via comando no banco + `api.mjs --reset`):
```bash
node .ai/scripts/api.mjs GET /api/vcard/<slug>   # privado sem token → 404
node .ai/scripts/api.mjs GET /api/qr/<slug>      # privado sem token → 404
# volte para 'public':
node .ai/scripts/api.mjs GET /api/vcard/<slug>   # 200 text/vcard
node .ai/scripts/api.mjs GET /api/qr/<slug>      # 200 image/svg+xml
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] as duas rotas usam `getCardAccess` e não importam mais `getPublicCardBySlug`
- [x] privado sem token → 404 nas duas; público → igual a antes
- [x] `/api/qr` só manda `public, max-age=3600` quando `via === "public"`
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- `/api/vcard/[slug]` and `/api/qr/[slug]` use getCardAccess with `?t=`; no more getPublicCardBySlug import.
- vCard cardUrl = share URL when accessed via token. QR cache: public max-age only when via=public, else private no-store (PNG too).
- Manual: public anon 200/200 (cache public); private anon 404/404; private owner 200/200. verify PASS.
