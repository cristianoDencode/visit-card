---
id: T-1003
title: Schemas zod shareLinkSchema e visibilitySchema
epic: E10-private-share
agent: coder
depends: [T-1002]
skill: testing-vitest
estimate: S
---

# T-1003 — Validação dos links e da visibilidade

## Objetivo
`src/lib/validation.ts` exporta `shareLinkSchema` (corpo do POST /api/share-links) e
`visibilitySchema` (corpo do PUT /api/profile/visibility), com testes.

## Ler antes (máx 4)
- `src/lib/validation.ts`
- `src/lib/validation.test.ts` (só o começo, para ver o estilo)

## Arquivos
- editar: `src/lib/validation.ts`
- editar: `src/lib/validation.test.ts`

## Passos
1. No topo de `validation.ts` importe `SHARE_DURATION_IDS` de `./share-link`.
2. No FIM do arquivo (depois de `reorderSchema`, porque usa `noControlChars`) adicione o código abaixo.
3. Adicione os testes dos critérios em `validation.test.ts`.
4. `node .ai/scripts/verify.mjs`.

## Código de referência
```ts
export const shareLinkSchema = z.object({
  duration: z.enum(SHARE_DURATION_IDS),
  label: z
    .string()
    .trim()
    .max(40, "Apelido: máximo de 40 caracteres")
    .refine(noControlChars, "Caracteres inválidos")
    .default(""),
});

export const visibilitySchema = z.object({ visibility: z.enum(["public", "private"]) });

export type ShareLinkInput = z.infer<typeof shareLinkSchema>;
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] teste: `{ duration: "24h" }` válido e `label` vira `""`
- [x] teste: `{ duration: "2h" }` inválido; `{ duration: "1h", label: "a\nb" }` inválido; label com 41 chars inválido
- [x] teste: `visibilitySchema` aceita `"private"` e recusa `"secret"`
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- `validation.ts`: shareLinkSchema (duration enum, label 0-40 no control chars), visibilitySchema, ShareLinkInput.
- 3 new tests in validation.test.ts. verify PASS.
