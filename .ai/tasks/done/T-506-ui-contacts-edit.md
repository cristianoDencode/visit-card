---
id: T-506
title: Contatos - editar, apagar e mudar ordem
epic: E5-ui
agent: coder
depends: [T-505, T-403, T-404]
skill: nextjs-page
estimate: M
---

# T-506 — Ações na lista de contatos

## Ler antes
- `src/components/ContactList.tsx`, `src/components/ContactForm.tsx`

## Arquivos
- editar: `src/components/ContactList.tsx`

## Passos
1. Estado `editingId: string | null`. Se o item está em edição, renderize `<ContactForm initial={item} onDone={() => setEditingId(null)} />` no lugar do card.
2. Em cada card, linha de botões pequenos (`min-h-10 px-3 rounded-lg border text-sm`):
   - "↑" (desabilitado no primeiro), "↓" (desabilitado no último): monta nova ordem de ids e faz `PUT /api/contacts/reorder` com `{ ids }`.
   - "Editar": `setEditingId(item.id)`.
   - "Apagar": `if (!window.confirm("Apagar este contato?")) return;` → `DELETE /api/contacts/{id}`.
   - Depois de cada ação com sucesso: `router.refresh()`.
3. Estado `busy` para desabilitar botões durante a requisição.

## Função auxiliar (dentro do arquivo)
```ts
function moveId(ids: string[], index: number, delta: -1 | 1): string[] {
  const next = [...ids];
  const target = index + delta;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Editar, apagar (com confirmação) e mover ↑/↓ funcionam
- [x] Botões ficam desabilitados durante a requisição
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Rewrote src/components/ContactList.tsx as Client Component: useState editingId/busy + useRouter.
- editingId: renders <ContactForm initial={item} onDone={() => setEditingId(null)}> in place of the card.
- Per-card button row (min-h-10 px-3 rounded-lg border text-sm): up/down disabled on first/last -> PUT /api/contacts/reorder with { ids } built by moveId(); Editar sets editingId; Apagar uses window.confirm then DELETE /api/contacts/{id}.
- busy=true during each fetch, all buttons disabled while busy; router.refresh() after each success.
- Moved the items.length === 0 early return AFTER the hooks to keep hooks unconditional.
- Verify: node .ai/scripts/verify.mjs -> PASS (typecheck/lint/test).
