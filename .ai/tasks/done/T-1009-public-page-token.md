---
id: T-1009
title: Página pública com token, tela "privado" e service worker
epic: E10-private-share
agent: coder
depends: [T-1008]
skill: nextjs-page
estimate: M
---

# T-1009 — `/c/[slug]?t=<token>`

## Objetivo
A página pública usa `getCardAccess`. Com token válido mostra o cartão e todos os links internos
(vCard, vCard de item, QR Pix) levam o token junto. Sem acesso mostra uma tela "Cartão privado" sem
nenhum dado do dono. Cada visita via token soma 1 em `view_count`. O service worker não guarda
páginas/rotas com `?t=` no cache.

## Ler antes (máx 4)
- `.ai/rag/chunks/private-share-links.md`
- `src/app/c/[slug]/page.tsx`
- `src/components/PublicContactButton.tsx` (só props e o `href` do vCard)
- `public/sw.js`

## Arquivos
- editar: `src/app/c/[slug]/page.tsx`
- editar: `src/components/PublicContactButton.tsx`
- editar: `src/components/PaymentCards.tsx` (só o `PixCard`)
- editar: `public/sw.js`

## Passos
1. `page.tsx`:
   1. `type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ t?: string | string[] }> };`
   2. função local:
      `async function readToken(searchParams: Props["searchParams"]): Promise<string | null> { const { t } = await searchParams; return typeof t === "string" ? t : null; }`
   3. `generateMetadata({ params, searchParams })`: use `getCardAccess(slug, await readToken(searchParams))`.
      `not_found` → `{ title: "Cartão não encontrado" }`; `denied` → `{ title: "Cartão privado", robots: { index: false, follow: false } }`;
      `ok` → igual a hoje usando `access.card`. NÃO mostre o nome quando `denied`.
   4. No componente: `const token = await readToken(searchParams); const access = await getCardAccess(slug, token);`
      `not_found` → `notFound()`; `denied` → `return <PrivateCardNotice />;`; `ok` → `const card = access.card;`.
   5. Conte a visita: `if (access.via === "token" && token) await recordShareLinkView(token, new Date().toISOString());`
   6. Links com token: botão "Salvar contato" → `href={withToken(`/api/vcard/${card.slug}`, token)}`;
      passe `token={token}` para `PublicContactButton` e `PixCard`.
   7. Remova o import de `getPublicCardBySlug`.
2. `PrivateCardNotice` (função no MESMO arquivo, sem dados do dono):
   ```tsx
   function PrivateCardNotice() {
     return (
       <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
         <span className="grid size-14 place-items-center rounded-2xl bg-surface-2 text-muted">
           <Icon name="lock" />
         </span>
         <h1 className="text-xl font-bold">Cartão privado</h1>
         <p className="text-muted text-pretty">
           Este link expirou, foi revogado ou não é válido. Peça um novo link para quem te enviou o cartão.
         </p>
       </main>
     );
   }
   ```
3. `PublicContactButton`: nova prop `token: string | null`; o `href` do vCard do item vira
   `withToken(`/api/vcard/${slug}?item=${encodeURIComponent(item.id)}`, token)`.
4. `PixCard`: nova prop `token: string | null`; `src` do QR vira
   `withToken(`/api/qr/${slug}?pix=${encodeURIComponent(itemId)}`, token)`.
5. `public/sw.js`:
   - `const CACHE = "vc-v3";` (apaga caches antigos no activate).
   - logo depois de `if (url.origin !== location.origin) return;` adicione:
     ```js
     // Temporary share links: never cache, or the card would open offline after the link expires.
     if (url.searchParams.has("t")) return;
     ```
6. `node .ai/scripts/verify.mjs` e teste manual no navegador.

## Teste manual (navegador)
1. `node .ai/scripts/dev-server.mjs start`; logado, `PUT /api/profile/visibility visibility=private` e crie um link (`POST /api/share-links duration=1h`).
2. Janela anônima: `http://localhost:3000/c/<slug>` → "Cartão privado".
3. Janela anônima: a `url` do link → cartão aparece; "Salvar contato" baixa o .vcf; QR Pix (se houver) aparece.
4. `GET /api/share-links` → `viewCount` aumentou.
5. Janela normal (logado como dono) `/c/<slug>` sem token → cartão aparece (preview do dono).
6. Volte para `public` e confira que `/c/<slug>` abre para todos.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] privado sem token → tela "Cartão privado" e o título da aba NÃO tem o nome do dono
- [x] com token válido: cartão, vCard, vCard de item e QR Pix funcionam (todos com `t=` no href/src)
- [x] visita via token soma `viewCount`; visita do dono sem token não soma
- [x] `sw.js` ignora requisições com `?t=` e `CACHE = "vc-v3"`
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- `/c/[slug]/page.tsx`: searchParams `t` + getCardAccess in page and generateMetadata; denied -> PrivateCardNotice (title 'Cartão privado', no owner name); vCard/item/Pix hrefs via withToken.
- `PublicContactButton` and `PixCard` got `token` prop. `sw.js`: CACHE vc-v3 and skip any request with `?t=`.
- DESIGN CHANGE: counting the view in the server render counted 2x per visit (dev double render) and would count WhatsApp/Telegram link-preview bots. Now a client `ShareViewBeacon` (useRef guard) POSTs `/api/share-links/view` {token} (new public route, always ok, regex-checked). Context docs updated.
- Manual (curl): anon no token -> 'Cartão privado', title without name; bad token -> notice; valid token -> card, vCard href has ?t=; unknown slug 404; curl page fetch does not count, beacon POST counts +1, cross-origin POST 403. verify PASS.
