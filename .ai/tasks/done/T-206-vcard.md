---
id: T-206
title: Gerador de vCard com testes
epic: E2-lib
agent: coder
depends: [T-204]
skill: vcard-contacts
estimate: M
---

# T-206 — src/lib/vcard.ts

## Objetivo
Gerar o texto `.vcf` (vCard 3.0) que o celular entende como "Adicionar contato".

## Ler antes
- `.ai/skills/vcard-contacts/SKILL.md`
- `.ai/rag/chunks/vcard-format.md`

## Arquivos
- criar: `src/lib/vcard.ts`, `src/lib/vcard.test.ts`

## Contrato
```ts
import type { ContactType } from "./types";
export type VCardItem = { type: ContactType; label: string; value: string };
export type VCardInput = { displayName: string; headline?: string; items: VCardItem[]; cardUrl?: string };
export function escapeVCardText(text: string): string;
export function buildVCard(input: VCardInput): string;
```

## Regras de buildVCard
1. Linhas, nesta ordem, unidas com `"\r\n"` e com `"\r\n"` no final:
   `BEGIN:VCARD`, `VERSION:3.0`, `N:;<nome escapado>;;;`, `FN:<nome escapado>`,
   `TITLE:<headline escapado>` (só se headline não vazio), itens, `NOTE:Cartão digital: <cardUrl>` (só se cardUrl), `END:VCARD`.
2. Itens:
   - phone e whatsapp → `TEL;TYPE=CELL:+<digits>` — NÃO repita o mesmo número (Set).
   - email → `EMAIL;TYPE=INTERNET:<value>`
   - demais → `URL:<buildContactHref(type, value)>`
3. `escapeVCardText`: `\` → `\\`, `,` → `\,`, `;` → `\;`, quebra de linha → `\n`.

## Testes (mínimo)
- começa com `"BEGIN:VCARD\r\nVERSION:3.0\r\n"` e termina com `"END:VCARD\r\n"`
- `FN:Ana Silva` presente
- phone + whatsapp com o mesmo número geram só 1 linha `TEL`
- instagram `ana` gera `URL:https://instagram.com/ana`
- `escapeVCardText("a,b;c")` → `"a\\,b\;c"` (no código TS: `"a\\,b\;c"`)
- sem headline → não tem linha `TITLE:`

## Verificação
```bash
npx vitest run src/lib/vcard.test.ts
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Contrato e regras implementados
- [x] Testes passam
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `src/lib/vcard.ts`: `escapeVCardText` (escape backslash, `,`, `;`, newlines -> `\n`) and `buildVCard` per contract (CRLF lines: `BEGIN:VCARD`, `VERSION:3.0`, `N:;<name>;;;`, `FN:`, optional `TITLE:`, items, optional `NOTE:Cartão digital: <cardUrl>`, `END:VCARD`).
- Items: phone/whatsapp -> `TEL;TYPE=CELL:+<digits>` deduped with a Set (keeps first position); email -> `EMAIL;TYPE=INTERNET:<value>`; others -> `URL:<buildContactHref(type, value)>` from `src/lib/contact-types.ts`.
- Created `src/lib/vcard.test.ts` (8 tests): starts with `BEGIN:VCARD` + `VERSION:3.0`, ends `END:VCARD` with CRLF, `FN:Ana Silva` present, one TEL only when phone+whatsapp share the number, instagram -> `URL:https://instagram.com/ana`, `escapeVCardText("a,b;c")` -> `a\,b\;c`, no `TITLE:` without headline, NOTE only with cardUrl.
- Commands: `npx vitest run src/lib/vcard.test.ts` -> 8 passed; `node .ai/scripts/verify.mjs` -> PASS.
- Gotcha: vitest config has no globals, so the test file imports `describe/it/expect` from `"vitest"`.
