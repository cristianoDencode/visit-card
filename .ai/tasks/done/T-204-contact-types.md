---
id: T-204
title: Catálogo de tipos de contato (labels, normalização, links)
epic: E2-lib
agent: coder
depends: [T-203]
skill: vcard-contacts
estimate: M
---

# T-204 — src/lib/contact-types.ts

## Objetivo
Um só lugar que sabe, para cada tipo de contato: rótulo, ícone, placeholder, como normalizar, validar e montar o link.

## Ler antes
- `.ai/skills/vcard-contacts/SKILL.md` (tabela "Links por tipo")
- `src/lib/types.ts`, `src/lib/phone.ts`

## Arquivos
- criar: `src/lib/contact-types.ts`, `src/lib/contact-types.test.ts`

## Contrato
```ts
import type { ContactType } from "./types";

export type ContactKind = "phone" | "email" | "url" | "handle";
export type ContactTypeInfo = {
  type: ContactType;
  label: string;        // "Telefone", "WhatsApp", "E-mail", "Site", "Instagram", ...
  icon: string;         // emoji simples: "📞", "💬", "✉️", "🌐", "📸", "💼", "📘", "🎵", "✖️", "▶️", "🐙", "✈️"
  placeholder: string;  // "(21) 99999-8888", "voce@email.com", "seuusuario", "https://..."
  kind: ContactKind;
  baseUrl?: string;     // só para kind "handle": "https://instagram.com/" etc.
};

export const CONTACT_TYPES: ContactTypeInfo[];          // ordem: phone, whatsapp, email, website, instagram, linkedin, facebook, tiktok, x, youtube, github, telegram
export function getContactTypeInfo(type: ContactType): ContactTypeInfo;
export function normalizeContactValue(type: ContactType, raw: string): string;
export function isValidContactValue(type: ContactType, value: string): boolean;
export function buildContactHref(type: ContactType, value: string): string;
```

## Regras
- kind phone (phone, whatsapp): normalize = `normalizePhone`; valid = `isValidPhone`;
  href phone = `tel:+<digits>`; href whatsapp = `https://wa.me/<digits>`.
- kind email: normalize = trim + lowercase; valid = `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`; href = `mailto:<v>`.
- kind url (website): normalize = trim; se não começa com `http://` ou `https://`, prefixe `https://`;
  valid = `new URL(v)` não lança e protocolo é http/https; href = v.
- kind handle (redes): normalize = trim, remove `@` inicial; se começa com `http`, mantém a URL;
  valid = URL válida OU `/^[A-Za-z0-9._-]{1,60}$/`; href = URL se começa com http, senão `baseUrl + v`.
- baseUrls: instagram `https://instagram.com/`, linkedin `https://www.linkedin.com/in/`,
  facebook `https://facebook.com/`, tiktok `https://www.tiktok.com/@`, x `https://x.com/`,
  youtube `https://www.youtube.com/@`, github `https://github.com/`, telegram `https://t.me/`.

## Testes (mínimo)
- `normalizeContactValue("instagram", "@ana.silva")` → `"ana.silva"`
- `buildContactHref("instagram", "ana.silva")` → `"https://instagram.com/ana.silva"`
- `buildContactHref("tiktok", "ana")` → `"https://www.tiktok.com/@ana"`
- `buildContactHref("linkedin", "https://www.linkedin.com/in/ana")` → a própria URL
- `normalizeContactValue("website", "ana.dev")` → `"https://ana.dev"`
- `buildContactHref("whatsapp", "5521999998888")` → `"https://wa.me/5521999998888"`
- `isValidContactValue("email", "x@y")` false; `("email","x@y.com")` true
- `CONTACT_TYPES.length` === 12

## Verificação
```bash
npx vitest run src/lib/contact-types.test.ts
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Contrato implementado com os 12 tipos
- [x] Testes acima passam
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
Implante de src/lib/contact-types.ts: CONTACT_TYPES (12 tipos, order phone..telegram), getContactTypeInfo (Map lookp), normalizeContactValue, isValidContactValue, buildContactHref.
Kinds: phone (phone/whatsapp -> normalizePhone/isValidPhone, tel:+ / wa.me), email (trim+lowercase, mailto), url (website -> prefix https://), handle (strip leading @, keep http URL, baseUrl + value).
baseUrls per task: instagram, linkedin /in/, facebook, tiktok /@, x, youtube /@, github, telegram t.me.
New files: src/lib/contact-types.ts, src/lib/contact-types.test.ts (17 tests, includes all required cases).
Commands: npx vitest run src/lib/contact-types.test.ts -> 17 passed; node .ai/scripts/verify.mjs -> PASS.
No problems. Reused src/lib/phone.ts helpers; no new deps.
