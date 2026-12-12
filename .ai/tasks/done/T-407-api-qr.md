---
id: T-407
title: GET /api/qr/[slug] (imagem do QR code)
epic: E4-api
agent: coder
depends: [T-405]
skill: nextjs-route-handler
estimate: S
---

# T-407 — QR code do link público

## Ler antes
- `.ai/rag/chunks/qrcode-lib.md`

## Arquivos
- criar: `src/app/api/qr/[slug]/route.ts`

## Fluxo do GET
1. `const { slug } = await params;` → `getProfileBySlug(slug.toLowerCase())` → null: 404.
2. `const url = getCardUrl(profile.slug);`
3. `format = new URL(request.url).searchParams.get("format")`.
4. `format === "png"` → `QRCode.toBuffer(url, { type: "png", margin: 2, width: 1024, errorCorrectionLevel: "M" })`
   → `new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Content-Disposition": `attachment; filename="qr-${profile.slug}.png"` } })`.
5. Senão SVG: `QRCode.toString(url, { type: "svg", margin: 2, width: 512, errorCorrectionLevel: "M" })`
   → `new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=3600" } })`.

## Teste manual
```bash
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs GET /api/qr/ana-silva              # image/svg+xml, começa com <svg
node .ai/scripts/api.mjs GET "/api/qr/ana-silva?format=png" # (png N bytes)
node .ai/scripts/dev-server.mjs stop
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] SVG por padrão, PNG com `?format=png`
- [x] QR aponta para `<APP_URL>/c/<slug>`
- [x] 404 para slug inexistente
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created route `src/app/api/qr/[slug]/route.ts` (params as Promise, pattern from template + vcard route).
- GET: `getProfileBySlug(slug.toLowerCase())` -> 404 `fail(404,"NOT_FOUND")`; payload = `getCardUrl(profile.slug)`.
- `?format=png`: `QRCode.toBuffer` (margin 2, width 1024, ECL M) -> image/png + `Content-Disposition: attachment; filename="qr-<slug>.png"`.
- Default: `QRCode.toString` svg (margin 2, width 512, ECL M) -> image/svg+xml + `Cache-Control: public, max-age=3600`.
- Testes manual: slug `ana-silva` not in DB (has `ana-silva-2`) -> 404 confirmed; SVG/PNG 200; diff against locally generated expected SVG -> payload matches `<APP_URL>/c/<slug>`.
- Gotcha: in Git-Bash, `api.mjs GET /api/...` breaks (MSYS rewrites `/api/...` to `C:/Program Files/Git/...`); need `export MSYS2_ARG_CONV_EXCL='*'`.
- `node .ai/scripts/verify.mjs` -> PASS.
