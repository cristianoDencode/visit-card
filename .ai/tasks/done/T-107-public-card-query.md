---
id: T-107
title: Consulta do cartão público por slug
epic: E1-banco
agent: coder
depends: [T-106]
skill: sqlite-repository
estimate: S
---

# T-107 — getPublicCardBySlug

## Objetivo
Uma função que devolve tudo que a página pública precisa, SEM dados privados (sem userId, sem e-mail de login).

## Ler antes
- `src/server/repositories/profiles.ts`
- `src/lib/types.ts` (tipo `PublicCard`)

## Arquivos
- editar: `src/server/repositories/profiles.ts` (adicionar no final)

## Contrato
```ts
import { listContactItems } from "./contact-items";
export async function getPublicCardBySlug(slug: string): Promise<PublicCard | null> {
  const profile = await getProfileBySlug(slug.toLowerCase());
  if (!profile) return null;
  const items = await listContactItems(profile.id);
  return {
    slug: profile.slug,
    displayName: profile.displayName,
    headline: profile.headline,
    items: items.map(({ id, type, label, value }) => ({ id, type, label, value })),
  };
}
```

## Passos
1. Adicione o import de `listContactItems` no topo de `profiles.ts` e o tipo `PublicCard` no import de tipos.
2. Adicione a função no final.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `getPublicCardBySlug` exportada de `profiles.ts`
- [x] Retorno não contém `userId` nem `profileId`
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- profiles.ts: import type ajustado a `{ Profile, PublicCard }` + new `import { listContactItems } from "./contact-items"`.
- Appended `getPublicCardBySlug` at the end, exactly as the task contract: slug lowercased, `null` if no profile, items mapped to `{ id, type, label, value }`.
- File edited: src/server/repositories/profiles.ts (only file touched).
- Command: `node .ai/scripts/verify.mjs` -> PASS (typecheck | lint | test).
- Return exposes only slug, displayName, headline, items; no userId, no profileId (neither in object nor in type PublicCard).
- No new packages, no TODO, no console.log.
