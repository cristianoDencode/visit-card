---
id: T-1008
title: API QR do link + PUT /api/profile/visibility
epic: E10-private-share
agent: coder
depends: [T-1007]
skill: nextjs-route-handler
estimate: S
---

# T-1008 — QR de um link e troca de visibilidade

## Objetivo
`GET /api/share-links/:id/qr` devolve o QR da URL com token (só para o dono). `PUT /api/profile/visibility`
liga/desliga o modo privado.

## Ler antes (máx 4)
- `src/app/api/qr/[slug]/route.ts` (copiar o jeito de gerar SVG/PNG)
- `src/app/api/profile/route.ts` (modelo do PUT)
- `.ai/context/api-contract.md` (seção "Compartilhamento privado")

## Arquivos
- criar: `src/app/api/share-links/[id]/qr/route.ts`
- criar: `src/app/api/profile/visibility/route.ts`

## Passos
1. QR do link (GET):
   1. `requireUser` (401) → `getProfileByUserId` (404) → `const { id } = await params;`
   2. `const link = await findShareLink(id, profile.id);`
      se `!link || !isShareLinkActive(link.expiresAt)` → `fail(404, "NOT_FOUND", "Link não encontrado")`.
   3. `const text = getShareUrl(profile.slug, link.token);`
   4. `?format=png` → `QRCode.toBuffer(text, { type: "png", margin: 2, width: 1024, errorCorrectionLevel: "M" })`,
      headers `Content-Type: image/png`, `Content-Disposition: attachment; filename="qr-${profile.slug}-link.png"`,
      `Cache-Control: private, no-store`.
   5. Senão SVG (`QRCode.toString`, width 512, margin 2, ECL "M"), `Cache-Control: private, no-store`.
2. Visibilidade (PUT): `requireUser` (401) → perfil (404) → JSON (400) → `visibilitySchema.safeParse` (400)
   → `setProfileVisibility(profile.id, parsed.data.visibility)`; null → 404; senão `ok(updated)`.
3. `node .ai/scripts/verify.mjs` e teste manual.

## Teste manual
```bash
node .ai/scripts/api.mjs PUT /api/profile/visibility visibility=private   # 200, data.visibility = private
node .ai/scripts/api.mjs PUT /api/profile/visibility visibility=secret    # 400
node .ai/scripts/api.mjs POST /api/share-links duration=1h                # pegue o id
node .ai/scripts/api.mjs GET /api/share-links/<id>/qr                     # image/svg+xml
node .ai/scripts/api.mjs GET "/api/share-links/<id>/qr?format=png"        # png
node .ai/scripts/api.mjs PUT /api/profile/visibility visibility=public    # volte ao normal
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] QR do link: SVG por padrão, PNG com `?format=png`, sempre `private, no-store`, 404 para link de outro/expirado
- [x] `PUT /api/profile/visibility` muda o perfil e valida o corpo (400 para valor inválido)
- [x] sem login → 401 nas duas
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- Created `src/app/api/share-links/[id]/qr/route.ts` (owner-only SVG/PNG, private no-store, 404 if not owner/expired) and `src/app/api/profile/visibility/route.ts` (PUT, visibilitySchema).
- Manual: visibility private 200 / secret 400; link QR svg 200, png 200, unknown id 404; no login 401 on both.
- Anon with token: public 200, vcard 200 (NOTE has ?t= URL), qr 200 with private no-store. verify PASS.
