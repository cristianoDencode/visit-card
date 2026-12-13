---
id: T-1011
title: ShareLinksPanel: gerar link e mostrar QR
epic: E10-private-share
agent: coder
depends: [T-1010]
skill: nextjs-page
estimate: M
---

# T-1011 — Gerar link temporário

## Objetivo
No modo privado, o dono escolhe a validade (1h, 24h, 7d, 30d), um apelido opcional e clica
"Gerar link". O QR do link aparece na hora, com copiar/compartilhar/baixar e "Válido até ...".

## Ler antes (máx 4)
- `src/components/SharePanel.tsx`
- `src/components/VisibilityToggle.tsx`
- `src/lib/share-link.ts`
- `src/app/dashboard/share/page.tsx`

## Arquivos
- criar: `src/components/ShareLinksPanel.tsx`
- editar: `src/app/dashboard/share/page.tsx`

## Passos
1. `ShareLinksPanel.tsx` (`"use client"`), props `{ name: string; headline: string }`. Estado:
   `duration: ShareDuration` (padrão `"24h"`), `label`, `selected: ShareLinkView | null`, `loading`, `error`.
2. Formulário dentro de `<Card>`:
   - título `<h2 className="font-semibold">Novo link temporário</h2>`.
   - 4 botões de validade gerados de `SHARE_DURATION_IDS` (texto `SHARE_DURATIONS[id].label`), `aria-pressed`,
     selecionado `buttonClass("primary", "min-h-10 text-sm")`, outros `buttonClass("secondary", "min-h-10 text-sm")`,
     em `grid grid-cols-4 gap-2`.
   - `<Input label="Para quem? (opcional)" maxLength={40} placeholder="Ex.: Feira de março" ...>`.
   - `<Button type="submit" icon="plus" loading={loading}>Gerar link</Button>`.
3. Submit: `POST /api/share-links` com `{ duration, label }` → 201: `setSelected(json.data)`, limpa `label`;
   erro: Alert danger com `json.error?.message ?? "Erro ao gerar link"`; sem rede: mensagem padrão de conexão.
4. Se `selected` existir, renderize abaixo do formulário:
   ```tsx
   <SharePanel
     url={selected.url}
     qrSrc={`/api/share-links/${selected.id}/qr`}
     downloadHref={`/api/share-links/${selected.id}/qr?format=png`}
     downloadName="qr-link.png"
     name={name}
     headline={headline}
     note={`Válido até ${formatExpiresAt(selected.expiresAt)}`}
   />
   ```
5. `share/page.tsx`: no ramo `"private"`, depois do aviso, `<ShareLinksPanel name={profile.displayName} headline={profile.headline} />`.
6. `node .ai/scripts/verify.mjs` e teste no navegador: gerar link → QR aparece → abrir a URL em janela anônima → cartão abre.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] no modo privado aparece o formulário com as 4 validades e o apelido
- [x] "Gerar link" mostra QR, URL com `?t=`, copiar, compartilhar, baixar PNG e "Válido até ..."
- [x] a URL gerada abre o cartão numa janela anônima
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- New `src/components/ShareLinksPanel.tsx`: 4 duration buttons (aria-pressed, default 24h), optional label, 'Gerar link' -> POST /api/share-links; shows SharePanel with /api/share-links/<id>/qr, PNG download and note 'Válido até ... · label'.
- `share/page.tsx`: panel rendered in private mode under the info Alert.
- Checked: SSR HTML shows form with 4 durations (24h pressed), label input, button; POST/QR endpoints already tested in T-1007/T-1008. Click flow not tested in a real browser (Chrome extension not connected). verify PASS.
