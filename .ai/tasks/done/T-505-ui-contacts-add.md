---
id: T-505
title: Tela de contatos - listar e adicionar
epic: E5-ui
agent: coder
depends: [T-504, T-402]
skill: nextjs-page
estimate: M
---

# T-505 — dashboard/contacts

## Ler antes
- `src/lib/contact-types.ts` (CONTACT_TYPES, getContactTypeInfo)
- `src/components/ProfileForm.tsx` (estilo de form)

## Arquivos
- criar: `src/app/dashboard/contacts/page.tsx`, `src/components/ContactForm.tsx`, `src/components/ContactList.tsx`

## Passos
1. `page.tsx` (Server, async): user + profile; `const items = await listContactItems(profile.id);`
   Render: `<h1>Contatos</h1>`, `<ContactList items={items} />`, `<ContactForm />`. metadata title "Contatos".
2. `ContactForm.tsx` ("use client"), props `{ initial?: { id: string; type: ContactType; label: string; value: string }; onDone?: () => void }`:
   - `<select>` com `CONTACT_TYPES` (`{icon} {label}`), input "Rótulo (opcional)", input "Valor" com `placeholder` do tipo.
   - Sem `initial`: `POST /api/contacts`. Com `initial`: `PATCH /api/contacts/{initial.id}` (será usado na T-506).
   - Sucesso: limpa campos (se novo), `router.refresh()`, chama `onDone?.()`. Erro: mostra mensagem.
   - Botão: "Adicionar" ou "Salvar".
3. `ContactList.tsx` ("use client" — a T-506 adiciona botões), props `{ items: ContactItem[] }`:
   - Lista vazia: "Nenhum contato ainda. Adicione abaixo."
   - Cada item numa `Card`: `{icon} {label || info.label}` em negrito + `value` em cinza
     (para phone/whatsapp mostre `formatPhone(value)`).

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Adicionar contato pela tela aparece na lista sem recarregar manualmente
- [x] Erro de validação aparece na tela
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created src/app/dashboard/contacts/page.tsx (server async: requireUser + profile + listContactItems, metadata "Contatos"), src/components/ContactForm.tsx, src/components/ContactList.tsx.
- ContactForm: select with CONTACT_TYPES (icon + label), inputs Rótulo (optional) and Valor with placeholder from getContactTypeInfo(type).placeholder. Without initial -> POST /api/contacts (button Adicionar, clears fields on success); with initial -> PATCH /api/contacts/{id} (button Salvar, for T-506). Success: router.refresh() + onDone?.(); error: red message from json.error?.message.
- ContactList: empty shows "Nenhum contato ainda. Adicione abaixo."; each item in Card with {icon} {label || info.label} bold + value gray (formatPhone for phone/whatsapp).
- Commands: node .ai/scripts/verify.mjs -> PASS (typecheck/lint/test).
