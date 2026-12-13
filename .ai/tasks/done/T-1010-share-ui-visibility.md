---
id: T-1010
title: SharePanel genérico + seletor Público/Privado
epic: E10-private-share
agent: coder
depends: [T-1009]
skill: nextjs-page
estimate: M
---

# T-1010 — Escolher "Quem pode ver" na tela Compartilhar

## Objetivo
Na tela `/dashboard/share` o dono escolhe "Público" ou "Só com link temporário". `SharePanel` deixa de
depender do slug (recebe as URLs do QR prontas) para poder ser reusado com links temporários na T-1011.

## Ler antes (máx 4)
- `src/components/SharePanel.tsx`
- `src/app/dashboard/share/page.tsx`
- `src/components/ProfileForm.tsx` (modelo de fetch + `router.refresh()` + Alert)

## Arquivos
- editar: `src/components/SharePanel.tsx`
- criar: `src/components/VisibilityToggle.tsx`
- editar: `src/app/dashboard/share/page.tsx`

## Passos
1. `SharePanel` — troque as props por:
   ```ts
   type Props = {
     url: string;          // link que será copiado/compartilhado
     qrSrc: string;        // src do <img> do QR (SVG)
     downloadHref: string; // href do PNG
     downloadName: string; // nome do arquivo baixado
     name: string;
     headline: string;
     note?: string;        // texto extra abaixo do QR, ex.: "Válido até 12/12/2026, 14:30"
   };
   ```
   - `<img src={qrSrc} ...>`; botão "Baixar QR" usa `href={downloadHref} download={downloadName}`.
   - se `note` existir, mostre `<p className="text-center text-sm font-medium">{note}</p>` logo abaixo do texto "Peça para a pessoa...".
   - o resto (compartilhar, copiar, "Ver cartão" com `href={url}`) fica igual.
2. Crie `VisibilityToggle.tsx` (`"use client"`), props `{ visibility: ProfileVisibility }`:
   - 2 botões lado a lado (`grid grid-cols-2 gap-2`), cada um com `aria-pressed`:
     - `public`: ícone `website`, título "Público", texto "Qualquer pessoa com o link ou QR".
     - `private`: ícone `lock`, título "Só com link", texto "Links com validade que você gera".
     - o selecionado usa `buttonClass("primary", ...)`, o outro `buttonClass("secondary", ...)`.
   - clique no não-selecionado → `fetch("/api/profile/visibility", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ visibility }) })`
     → ok: `router.refresh()`; erro: `<Alert tone="danger">` com `json.error?.message ?? "Erro ao salvar"`; sem rede: "Sem conexão. Verifique sua internet e tente de novo.".
   - enquanto salva, os dois botões ficam `disabled`.
   - envolva tudo em `<Card>` com título `<h2 className="font-semibold">Quem pode ver seu cartão</h2>`.
3. `share/page.tsx`:
   - renderize `<VisibilityToggle visibility={profile.visibility} />` logo depois do `PageHeader`.
   - `profile.visibility === "public"` → `SharePanel` como hoje, com
     `qrSrc={`/api/qr/${profile.slug}`}` `downloadHref={`/api/qr/${profile.slug}?format=png`}` `downloadName={`qr-${profile.slug}.png`}`.
   - `"private"` → por enquanto `<Alert tone="info">Seu cartão está privado: o link /c/{profile.slug} sem token não abre para ninguém além de você. Gere um link temporário abaixo.</Alert>`
     (o gerador entra na T-1011).
4. `node .ai/scripts/verify.mjs` e teste no navegador (trocar entre os dois modos; o QR fixo some no privado).

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `SharePanel` não recebe mais `slug`; usa `qrSrc`, `downloadHref`, `downloadName`, `note?`
- [x] modo público: tela igual a antes (QR, copiar, compartilhar, baixar, ver cartão)
- [x] trocar o modo pelo seletor salva e a página atualiza sozinha
- [x] modo privado: QR fixo NÃO aparece
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- `SharePanel`: props url/qrSrc/downloadHref/downloadName/name/headline/note? (no slug).
- New `VisibilityToggle` (Card, 2 aria-pressed buttons, PUT /api/profile/visibility + router.refresh, Alert on error).
- `share/page.tsx`: toggle after header; public -> SharePanel with /api/qr/<slug>; private -> info Alert, no fixed QR.
- Checked via SSR HTML with owner cookie (Chrome extension not connected): private shows toggle + alert and no /api/qr/<slug>; public shows QR img, PNG href and download name. Click flow not tested in a real browser. verify PASS.
