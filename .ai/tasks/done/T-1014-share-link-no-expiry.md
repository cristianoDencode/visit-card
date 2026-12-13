---
id: T-1014
title: Link temporário "Sem prazo" (link fixo com hash)
epic: E10-private-share
agent: coder
depends: [T-1013]
skill: testing-vitest
estimate: S
---

# T-1014 — Validade "Sem prazo"

## Objetivo
No modo "Só com link" o dono pode gerar um link com hash que não expira (para QR impresso/fixo).
Continua revogável e com contador de acessos.

## Ler antes (máx 4)
- `src/lib/share-link.ts`
- `src/components/ShareLinksPanel.tsx`

## Arquivos
- editar: `src/lib/share-link.ts` (+ teste)
- editar: `src/components/ShareLinksPanel.tsx`
- editar: `.ai/context/data-model.md`, `.ai/context/api-contract.md` (feito pelo planner)

## Passos
1. `SHARE_DURATION_IDS` ganha `"never"`; `SHARE_DURATIONS.never = { label: "Sem prazo", seconds: null }`.
2. `NEVER_EXPIRES_AT = "9999-12-31T23:59:59.999Z"` (a coluna é NOT NULL e a comparação de strings ISO continua valendo).
   `computeExpiresAt("never")` devolve essa constante.
3. `describeExpiry(iso)`: `"Sem prazo"` para a constante, senão `"Válido até <data>"`. Usar no `ShareLinksPanel` (nota do QR e lista).
4. Botões de validade: `grid-cols-3 sm:grid-cols-5`.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `POST /api/share-links { duration: "never" }` → 201 com `expiresAt` = `NEVER_EXPIRES_AT`
- [x] testes de `computeExpiresAt("never")` e `describeExpiry`
- [x] UI mostra "Sem prazo" no botão, na nota do QR e na lista
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- `share-link.ts`: duration `never` (label 'Sem prazo', seconds null), NEVER_EXPIRES_AT = 9999-12-31T23:59:59.999Z (column stays NOT NULL, queries unchanged), describeExpiry(); tests added.
- `ShareLinksPanel`: 5 duration buttons (grid-cols-3 sm:grid-cols-5), describeExpiry in QR note and list.
- Docs: data-model, api-contract, ROADMAP, README.
- Manual (dev): POST duration=never -> 201 expiresAt 9999-...; token opens the private card; share page shows 'Sem prazo' button + list item. No migration needed. verify PASS.
