---
id: T-507
title: Tela Compartilhar (QR code, copiar, compartilhar, baixar)
epic: E5-ui
agent: coder
depends: [T-503, T-407]
skill: nextjs-page
estimate: M
---

# T-507 — dashboard/share

## Ler antes
- `.ai/rag/chunks/web-share-clipboard.md`
- `.ai/rag/chunks/qrcode-lib.md`

## Arquivos
- criar: `src/app/dashboard/share/page.tsx`, `src/components/SharePanel.tsx`

## Passos
1. `page.tsx` (Server): user + profile; `<SharePanel slug={profile.slug} url={getCardUrl(profile.slug)} name={profile.displayName} />`. metadata title "Compartilhar".
2. `SharePanel.tsx` ("use client"):
   - `<img src={`/api/qr/${slug}`} alt="QR code do seu cartão" className="mx-auto aspect-square w-full max-w-xs rounded-2xl bg-white p-4" />`
     (use `<img>` normal; se o ESLint reclamar de `@next/next/no-img-element`, adicione `{/* eslint-disable-next-line @next/next/no-img-element */}` na linha anterior — é o único lugar permitido).
   - Texto: "Peça para a pessoa apontar a câmera para o QR code."
   - URL em texto pequeno, quebrando linha (`break-all`).
   - Botões: "Compartilhar link" (navigator.share com fallback copiar), "Copiar link" (mostra "Link copiado!" 2s),
     "Baixar QR code" (`<a href={`/api/qr/${slug}?format=png`} download>` estilizado como botão secundário),
     "Ver meu cartão" (`<a href={url} target="_blank" rel="noopener noreferrer">`).

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] QR code aparece e aponta para o link público
- [x] Copiar, compartilhar e baixar funcionam (compartilhar cai para copiar no desktop)
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `src/app/dashboard/share/page.tsx` (Server: requireUser + profile, metadata "Compartilhar") and `src/components/SharePanel.tsx` (Client: img QR via /api/qr/<slug>, navigator.share with clipboard fallback, "Link copiado!" 2s, <a download> PNG, <a target=_blank> to card).
- Reused @/components/ui/Button and patterns from dashboard/contacts page.
- Verified: node .ai/scripts/verify.mjs -> PASS; page HTML (session cookie) has the img src="/api/qr/sharecheck", all 4 actions and target="_blank" rel="noopener noreferrer"; /api/qr/sharecheck -> 200 image/svg+xml; ?format=png -> 200 image/png + Content-Disposition attachment.
- NOTE: api.mjs only works with routes passed as GET /path?path=/path (plain path -> "Invalid URL").
- Dev server occasionally drops between tool calls; restart with dev-server.mjs start when needed.
- Test user share.check@t.com (slug sharecheck) left in dev DB from the smoke test.
