---
id: T-203
title: Normalizar, validar e formatar telefone
epic: E2-lib
agent: coder
depends: [T-201]
skill: testing-vitest
estimate: S
---

# T-203 — src/lib/phone.ts

## Objetivo
Funções puras para telefone (usadas por phone e whatsapp).

## Ler antes
- `.ai/rag/chunks/phone-normalization.md`

## Arquivos
- criar: `src/lib/phone.ts`, `src/lib/phone.test.ts`

## Contrato
```ts
export function normalizePhone(input: string): string; // só dígitos. Se o input NÃO começa com "+" e tem 10–11 dígitos => prefixa "55"
export function isValidPhone(digits: string): boolean; // /^\d{10,15}$/
export function formatPhone(digits: string): string;   // "5521999998888" -> "+55 (21) 99999-8888"
                                                       // "552133334444"  -> "+55 (21) 3333-4444"
                                                       // outros -> "+" + digits
```

## Passos
1. Implemente. `formatPhone` para BR (começa com 55 e tem 12 ou 13 dígitos):
   DDD = 2 dígitos após 55; número = resto; hífen antes dos 4 últimos.
2. Testes:
   - `normalizePhone("(21) 99999-8888")` → `"5521999998888"`
   - `normalizePhone("+55 21 99999-8888")` → `"5521999998888"`
   - `normalizePhone("+1 415 555 2671")` → `"14155552671"` (começa com `+`: mantém o DDI, não prefixa 55)
   - `normalizePhone("21 3333-4444")` → `"552133334444"`
   - `isValidPhone("123")` false; `isValidPhone("5521999998888")` true
   - os 3 exemplos de `formatPhone` do contrato

## Verificação
```bash
npx vitest run src/lib/phone.test.ts
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Input com `+` mantém o DDI informado; sem `+` e 10–11 dígitos ganha `55`
- [x] Todos os testes passam
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
Implemented `src/lib/phone.ts` (normalizePhone / isValidPhone / formatPhone) following `.ai/rag/chunks/phone-normalization.md`:
- normalizePhone: detects `+` BEFORE stripping non-digits; prefixes `55` only when there is no `+` and 10-11 digits.
- isValidPhone: `/^\d{10,15}$/`.
- formatPhone: BR (starts with `55`, 12 or 13 digits) -> `+55 (DDD) NNNNN-NNNN` (hyphen before the last 4 digits); otherwise `+` + digits.
- `src/lib/phone.test.ts`: 12 tests with all examples from the contract plus edges (9 digits, 16 digits, non-digit, foreign DDI).
Commands: `npx vitest run src/lib/phone.test.ts` -> 12/12 passed; `node .ai/scripts/verify.mjs` -> PASS.
No new dependencies and no other files touched.
