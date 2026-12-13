# Contrato da API REST

Base: `/api`. JSON. Sucesso `{ data }`, erro `{ error: { code, message } }`.
🔒 = precisa estar logado (cookie `vc_session`), senão 401.

## Auth
| Método | Rota | Body | Resposta |
|---|---|---|---|
| POST | /api/auth/register | `{ email, password, displayName }` | 201 `{ data: { user, profile } }` + cookie. 409 se e-mail existe |
| POST | /api/auth/login | `{ email, password }` | 200 `{ data: { user } }` + cookie. 401 `INVALID_CREDENTIALS` |
| POST | /api/auth/logout | — | 200 `{ data: { ok: true } }`, apaga cookie |
| GET | /api/auth/me 🔒 | — | 200 `{ data: { user, profile } }` |

## Perfil
| Método | Rota | Body | Resposta |
|---|---|---|---|
| GET | /api/profile 🔒 | — | `{ data: Profile }` |
| PUT | /api/profile 🔒 | `{ displayName, headline, slug }` | `{ data: Profile }`. 409 se slug em uso |

## Contatos (itens do cartão do usuário logado)
| Método | Rota | Body | Resposta |
|---|---|---|---|
| GET | /api/contacts 🔒 | — | `{ data: ContactItem[] }` ordenado por position |
| POST | /api/contacts 🔒 | `{ type, label?, value }` | 201 `{ data: ContactItem }` (position = fim da lista) |
| PATCH | /api/contacts/:id 🔒 | `{ type, label?, value }` (objeto completo, igual ao POST) | `{ data: ContactItem }`. 404 se não for do usuário |
| DELETE | /api/contacts/:id 🔒 | — | `{ data: { ok: true } }`. 404 se não for do usuário |
| PUT | /api/contacts/reorder 🔒 | `{ ids: string[] }` | `{ data: ContactItem[] }` (position = índice no array) |

## Público (sem login)
| Método | Rota | Resposta |
|---|---|---|
| GET | /api/public/:slug | `{ data: PublicCard }`. 404 se não existe |
| GET | /api/vcard/:slug | `text/vcard; charset=utf-8`, `Content-Disposition: attachment; filename="<slug>.vcf"`. Todos os itens |
| GET | /api/vcard/:slug?item=<id> | vCard só com nome + aquele item |
| GET | /api/qr/:slug | `image/svg+xml` QR code de `${NEXT_PUBLIC_APP_URL}/c/<slug>`. `?format=png` → `image/png` |
| GET | /api/qr/:slug?pix=<id> | `image/svg+xml` QR Pix "copia e cola" do item pix. 404 se o item não é pix. `no-store` |

## Validação (zod em `src/lib/validation.ts`)
- email: formato válido, minúsculo, trim, máx 254.
- password: 8–72 chars.
- displayName: 1–80. headline: 0–120.
- slug: regex `^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$`.
- type: um dos `CONTACT_TYPE_IDS` (`z.enum(CONTACT_TYPE_IDS)`). label: 0–40. value: 1–300, validado conforme o tipo (`checkContactValue` em `contact-types.ts`; pix/bank em `payment.ts`, com mensagem específica, ex.: "CPF inválido").

## Segurança transversal
- `src/proxy.ts`: POST/PUT/PATCH/DELETE em `/api/*` com `Origin` de outro host → 403 `FORBIDDEN` (CSRF).
- `next.config.ts`: CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, HSTS (prod).
- Rate limit: login 10/15min por IP + 5/15min por e-mail; register 10/15min por IP (sucesso também conta).

## Compartilhamento privado (E10)
Token do link: query `t` (`/c/<slug>?t=<token>`). Todas as rotas públicas aceitam `?t=`:
`/api/public/:slug?t=`, `/api/vcard/:slug?t=` (e `?item=<id>&t=`), `/api/qr/:slug?t=` (e `?pix=<id>&t=`).
Cartão privado sem token válido e sem ser o dono logado → **404** `NOT_FOUND` (igual a slug inexistente).
Acesso decidido em um lugar só: `getCardAccess(slug, token)` em `src/server/card-access.ts`.

| Método | Rota | Body | Resposta |
|---|---|---|---|
| PUT | /api/profile/visibility 🔒 | `{ visibility: "public" \| "private" }` | `{ data: Profile }` |
| GET | /api/share-links 🔒 | — | `{ data: ShareLinkView[] }` só ativos, mais novo primeiro |
| POST | /api/share-links 🔒 | `{ duration: "1h"\|"24h"\|"7d"\|"30d"\|"never", label? }` | 201 `{ data: ShareLinkView }`. 409 `CONFLICT` se já há 50 ativos |
| DELETE | /api/share-links/:id 🔒 | — | `{ data: { ok: true } }`. 404 se não é do usuário |
| POST | /api/share-links/view | `{ token }` (público, sem login) | `{ data: { ok: true } }` sempre; soma 1 em `view_count` se o token é válido |
| GET | /api/share-links/:id/qr 🔒 | — | `image/svg+xml` QR da `url` do link, `no-store`. `?format=png` → PNG download. 404 se não é do usuário ou expirou |

Cache: `/api/qr/:slug` só usa `public, max-age=3600` quando o cartão é público; privado → `private, no-store`.
Validação: `shareLinkSchema` (`duration` enum, `label` 0–40 sem caracteres de controle) e `visibilitySchema` em `src/lib/validation.ts`.
