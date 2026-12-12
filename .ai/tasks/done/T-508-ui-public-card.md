---
id: T-508
title: Página pública do cartão /c/[slug]
epic: E5-ui
agent: coder
depends: [T-501, T-406]
skill: vcard-contacts
estimate: M
---

# T-508 — A página que o visitante abre pelo QR code

## Objetivo
Lista de botões grandes: "Salvar contato" (todos os dados) e um botão por item. Tocar no telefone ADICIONA ao celular.

## Ler antes
- `.ai/templates/code/server-page.tsx.txt` (é o começo desta página)
- `.ai/skills/vcard-contacts/SKILL.md` (tabela de links)

## Arquivos
- criar: `src/app/c/[slug]/page.tsx`, `src/app/c/[slug]/not-found.tsx`, `src/components/PublicContactButton.tsx`

## Passos
1. `page.tsx` (Server): comece pelo template. Depois do nome/headline:
   - Avatar com iniciais: círculo `size-20 rounded-full bg-black text-white text-2xl grid place-items-center` com as 2 primeiras iniciais.
   - Botão principal: `<a href={`/api/vcard/${card.slug}`} className="... bg-black text-white">💾 Salvar contato</a>` (estilo de botão primário, `w-full min-h-14`).
   - `card.items.map((item) => <PublicContactButton key={item.id} slug={card.slug} item={item} />)` numa coluna com `gap-3`.
   - Rodapé pequeno: link "Crie seu cartão" → `/`.
2. `PublicContactButton.tsx` (SEM "use client" — são só links), props `{ slug: string; item: PublicCard["items"][number] }`:
   - `info = getContactTypeInfo(item.type)`; texto = `item.label || info.label`; subtítulo = phone/whatsapp: `formatPhone(item.value)`, senão `item.value`.
   - phone: link principal `href={`/api/vcard/${slug}?item=${item.id}`}` com texto "Adicionar {texto}" + link secundário pequeno "Ligar" `href={buildContactHref("phone", item.value)}`.
   - outros: `href={buildContactHref(item.type, item.value)}`, `target="_blank" rel="noopener noreferrer"` (exceto email: sem target).
   - Visual: botão branco com borda, ícone à esquerda, texto + subtítulo, `min-h-14 w-full rounded-2xl px-4`.
3. `not-found.tsx`: "Cartão não encontrado" + link para `/`.

## Verificação
```bash
node .ai/scripts/verify.mjs
node .ai/scripts/dev-server.mjs start   # abrir http://localhost:3000/c/<slug> e tocar nos botões
node .ai/scripts/dev-server.mjs stop
```

## Critérios de aceite
- [x] /c/<slug> mostra nome, headline, "Salvar contato" e um botão por item
- [x] Telefone aponta para `/api/vcard/<slug>?item=<id>`; WhatsApp para `wa.me`; redes para a URL correta
- [x] Slug inexistente mostra a página "Cartão não encontrado"
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Files: src/app/c/[slug]/page.tsx (server: template + avatar with initials (grid size-20 place-items-center rounded-full bg-black text-2xl text-white) + primary button 'Salvar contato' -> /api/vcard/<slug> + items column gap-3 + footer 'Crie seu cartão' -> /); src/app/c/[slug]/not-found.tsx; src/components/PublicContactButton.tsx (no 'use client', pure <a> links).
- Phone: primary <a href=/api/vcard/<slug>?item=<id>> text 'Adicionar <label>' + small link 'Ligar' tel:+; whatsapp -> wa.me; email -> mailto without target; others with target=_blank rel=noopener noreferrer (buildContactHref).
- Commands: node .ai/scripts/verify.mjs -> PASS; dev-server + curl: /c/ana-design (site/instagram ok), /c/bob (temporary items: phone -> /api/vcard/bob?item=<id> + tel + formatPhone; whatsapp -> wa.me), /c/dont-exist -> 404 'Cartão não found'. Temporary DB rows/scripts deleted, dev-server stopped.
