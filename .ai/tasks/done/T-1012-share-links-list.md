---
id: T-1012
title: ShareLinksPanel: lista, acessos e revogar
epic: E10-private-share
agent: coder
depends: [T-1011]
skill: nextjs-page
estimate: M
---

# T-1012 — Links ativos

## Objetivo
Abaixo do gerador aparece a lista de links ativos: apelido, validade, quantas vezes foi aberto e
quando. Cada link tem "QR" (mostra de novo no `SharePanel`) e "Revogar" (com confirmação em 2 cliques).

## Ler antes (máx 4)
- `src/components/ShareLinksPanel.tsx`
- `src/app/dashboard/share/page.tsx`
- `src/server/repositories/share-links.ts` (só `listActiveShareLinks`)

## Arquivos
- editar: `src/components/ShareLinksPanel.tsx`
- editar: `src/app/dashboard/share/page.tsx`

## Passos
1. `share/page.tsx` (Server Component): no ramo `"private"`, busque
   `const links = await listActiveShareLinks(profile.id, new Date().toISOString());`
   e passe `initialLinks={links.map((link) => ({ ...link, url: getShareUrl(profile.slug, link.token) }))}`.
2. `ShareLinksPanel`: nova prop `initialLinks: ShareLinkView[]`; estado `links` (começa com `initialLinks`)
   e `confirmId: string | null`.
   - ao criar um link (T-1011): além de `setSelected`, faça `setLinks((prev) => [json.data, ...prev])`.
3. Lista (só se `links.length > 0`), título `<h2 className="px-1 text-xs font-semibold tracking-wide text-muted uppercase">Links ativos</h2>`.
   Cada item, em um `<Card>`:
   - linha 1: `link.label || "Sem apelido"` (font-semibold, truncate).
   - linha 2 (text-sm text-muted): `Válido até ${formatExpiresAt(link.expiresAt)}`.
   - linha 3 (text-sm text-muted):
     `link.viewCount === 0 ? "Ainda não foi aberto" : `Aberto ${link.viewCount}x · último em ${formatExpiresAt(link.lastViewedAt ?? link.expiresAt)}``
   - botões: `<Button variant="secondary" icon="qr" onClick={() => setSelected(link)}>QR</Button>` e
     `<Button variant="danger" icon="trash" ...>` com texto `confirmId === link.id ? "Confirmar" : "Revogar"`.
4. Revogar: 1º clique → `setConfirmId(link.id)`; 2º clique → `DELETE /api/share-links/${link.id}`
   → ok: remove de `links`, e se `selected?.id === link.id` → `setSelected(null)`; `setConfirmId(null)`.
   Erro: Alert danger. NÃO use `window.confirm`.
5. `node .ai/scripts/verify.mjs` e teste no navegador (abaixo).

## Teste manual
1. Gere 2 links. Recarregue a página → os 2 aparecem na lista (vieram do servidor).
2. Abra um deles numa janela anônima e recarregue o dashboard → "Aberto 1x".
3. Revogar (2 cliques) → some da lista; a URL na janela anônima agora mostra "Cartão privado".

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] lista mostra apelido, validade e acessos; recarregar a página mantém a lista
- [x] "QR" mostra o QR daquele link no `SharePanel`
- [x] "Revogar" pede confirmação (2º clique), remove o link e a URL deixa de abrir o cartão
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- `ShareLinksPanel`: prop initialLinks, state links/confirmId/revokingId; 'Links ativos' cards with label (or 'Sem apelido'), 'Válido até', views ('Ainda não foi aberto' / 'Aberto Nx · último em ...'), QR button (setSelected) and 2-click Revogar/Confirmar (no window.confirm; blur cancels). Created links are prepended. DELETE 404 also drops the row.
- Dates use suppressHydrationWarning (server vs browser ICU may format differently).
- `share/page.tsx` loads listActiveShareLinks + getShareUrl in private mode.
- Checked: SSR lists 2 links with labels, validity and view counts; revoking a link via DELETE makes its URL show the 'Cartão privado' notice. Click flow not tested in a real browser (Chrome extension not connected). verify PASS.
