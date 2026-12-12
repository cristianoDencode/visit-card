---
id: T-205
title: Schemas zod de validação da API
epic: E2-lib
agent: coder
depends: [T-202, T-204]
skill: nextjs-route-handler
estimate: M
---

# T-205 — src/lib/validation.ts

## Objetivo
Validar e normalizar toda entrada da API num só arquivo.

## Ler antes
- `.ai/rag/chunks/zod-basics.md`
- `.ai/context/api-contract.md` (seção Validação)

## Arquivos
- criar: `src/lib/validation.ts`, `src/lib/validation.test.ts`

## Contrato
```ts
import { z } from "zod";
import { CONTACT_TYPE_IDS } from "./types";
import { SLUG_REGEX } from "./slug";
import { normalizeContactValue, isValidContactValue } from "./contact-types";

const email = z.string().trim().toLowerCase().email("E-mail inválido").max(254);
const password = z.string().min(8, "A senha precisa de pelo menos 8 caracteres").max(72, "Senha muito longa");
const displayName = z.string().trim().min(1, "Informe o nome").max(80);

export const registerSchema = z.object({ email, password, displayName });
export const loginSchema = z.object({ email, password: z.string().min(1, "Informe a senha") });
export const profileSchema = z.object({
  displayName,
  headline: z.string().trim().max(120).default(""),
  slug: z.string().trim().toLowerCase().regex(SLUG_REGEX, "Link inválido: use 3 a 40 letras minúsculas, números ou hífen"),
});
export const contactSchema = z
  .object({
    type: z.enum(CONTACT_TYPE_IDS),
    label: z.string().trim().max(40).default(""),
    value: z.string().trim().min(1, "Informe o valor").max(300),
  })
  .transform((d) => ({ ...d, value: normalizeContactValue(d.type, d.value) }))
  .refine((d) => isValidContactValue(d.type, d.value), { message: "Valor inválido para este tipo de contato", path: ["value"] });
export const reorderSchema = z.object({ ids: z.array(z.string().min(1)).min(1).max(100) });

export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
```

## Testes (mínimo)
- registerSchema: e-mail `" ANA@X.COM "` vira `"ana@x.com"`; senha `"123"` falha
- profileSchema: slug `"Ana-Maria"` vira `"ana-maria"` e passa; slug `"a"` falha
- contactSchema: `{type:"phone", value:"(21) 99999-8888"}` → value `"5521999998888"`, label `""`
- contactSchema: `{type:"email", value:"nada"}` falha com path `["value"]`
- contactSchema: `{type:"fax", value:"1"}` falha
- reorderSchema: `{ids:[]}` falha

## Verificação
```bash
npx vitest run src/lib/validation.test.ts
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Todos os schemas e tipos do contrato exportados
- [x] Testes passam
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega

Implante de `src/lib/validation.ts` per the contract of the task: builders `email`, `password`, `displayName`; schemas `registerSchema`, `loginSchema`, `profileSchema` (headline default `""`), `contactSchema` (transform `normalizeContactValue` + refine `isValidContactValue` reported at path `["value"]`), `reorderSchema`; exported types `RegisterInput`, `ProfileInput`, `ContactInput`.
Files created: `src/lib/validation.ts` and `src/lib/validation.test.ts` (13 tests, all cases demanded: `" ANA@X.COM "` → `"ana@x.com"`, password `"123"` fails, slug `"Ana-Maria"` → `"ana-maria"`, slug `"a"` fails, phone `"(21) 99999-8888"` → `"5521999998888"` with label `""`, email `"nada"` fails at path `["value"]`, type `"fax"` fails, ids `[]` fails).
Error messages copied byte-for-byte from the contract via a node replace (the `edit` tool does not match the accented lines in the `.md` of the task); after that, checked with node that every contract literal exists in the source.
Caveat zod v4: `safeParse` returns a discriminated union, so before reading `parsed.error.issues` you narrow with `if (parsed.success) throw new Error("expected validation failure");` (without narrowing you get TS18048).
Commands: `npx vitest run src/lib/validation.test.ts` → 13 passed; `npx tsc --noEmit` → clean; `node .ai/scripts/verify.mjs` → PASS. No new deps, only the two files of the task touched.
