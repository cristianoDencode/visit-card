---
name: vcard-contacts
description: Gerar vCard (.vcf) para adicionar contato no celular e montar links de contato (tel, wa.me, mailto, redes sociais). Use em tarefas de contact-types, vcard e página pública.
---

# vCard e links

## Formato vCard 3.0 (máxima compatibilidade iOS/Android)
- Linhas separadas por `\r\n` (CRLF). Termina com `END:VCARD\r\n`.
- Escapar em valores de texto: `\` → `\\`, `,` → `\,`, `;` → `\;`, quebra de linha → `\n`.
```
BEGIN:VCARD
VERSION:3.0
N:;Maria Silva;;;
FN:Maria Silva
TITLE:Designer
TEL;TYPE=CELL:+5521999998888
EMAIL;TYPE=INTERNET:maria@ex.com
URL:https://instagram.com/maria
X-SOCIALPROFILE;TYPE=instagram:https://instagram.com/maria
NOTE:Cartão digital: https://site.com/c/maria
END:VCARD
```
- Telefone: `+` + dígitos. WhatsApp também vira `TEL;TYPE=CELL` (é um número).
- Redes/site: `URL:` (todos os celulares entendem) + `X-SOCIALPROFILE` (opcional, iOS).
- `N:` simples: coloque o nome inteiro no 2º campo (`N:;<nome>;;;`) — não tente separar sobrenome.

## Resposta HTTP
```ts
return new Response(vcf, {
  headers: {
    "Content-Type": "text/vcard; charset=utf-8",
    "Content-Disposition": `attachment; filename="${slug}.vcf"`,
    "Cache-Control": "no-store",
  },
});
```
No celular, abrir esse link mostra "Adicionar aos contatos".

## Links por tipo (`src/lib/contact-types.ts`)
| type | value guardado | href |
|---|---|---|
| phone | `5521999998888` | `/api/vcard/<slug>?item=<id>` (adiciona) — botão secundário `tel:+5521999998888` |
| whatsapp | `5521999998888` | `https://wa.me/5521999998888` |
| email | `a@b.com` | `mailto:a@b.com` |
| website | `https://...` | o próprio valor (adicione `https://` se faltar) |
| instagram | `usuario` | `https://instagram.com/usuario` |
| linkedin | `usuario` | `https://www.linkedin.com/in/usuario` |
| facebook | `usuario` | `https://facebook.com/usuario` |
| tiktok | `usuario` | `https://www.tiktok.com/@usuario` |
| x | `usuario` | `https://x.com/usuario` |
| youtube | `usuario` | `https://www.youtube.com/@usuario` |
| github | `usuario` | `https://github.com/usuario` |
| telegram | `usuario` | `https://t.me/usuario` |

Normalização do value de rede: remova `@` inicial; se o usuário colar uma URL completa, use a URL como está.
Telefone: remova tudo que não é dígito; se tiver 10–11 dígitos (sem DDI), prefixe `55`.
