---
id: T-106
title: Repositório de itens de contato
epic: E1-banco
agent: coder
depends: [T-105]
skill: sqlite-repository
estimate: M
---

# T-106 — src/server/repositories/contact-items.ts

## Objetivo
Listar, criar, editar, apagar e reordenar os contatos de um perfil. TODA função recebe `profileId`
para garantir que um usuário só mexe nos próprios itens.

## Ler antes
- `.ai/skills/sqlite-repository/SKILL.md`
- `src/server/repositories/profiles.ts` (estilo)

## Arquivos
- criar: `src/server/repositories/contact-items.ts`

## Contrato
```ts
import "server-only";
import type { ContactItem, ContactType } from "@/lib/types";
export type ContactItemData = { type: ContactType; label: string; value: string };

export async function listContactItems(profileId: string): Promise<ContactItem[]>;            // ORDER BY position, created_at
export async function getContactItem(profileId: string, id: string): Promise<ContactItem | null>;
export async function createContactItem(profileId: string, data: ContactItemData): Promise<ContactItem>;
export async function updateContactItem(profileId: string, id: string, data: ContactItemData): Promise<ContactItem | null>;
export async function deleteContactItem(profileId: string, id: string): Promise<boolean>;
export async function reorderContactItems(profileId: string, ids: string[]): Promise<ContactItem[]>;
```

## Regras
- `createContactItem`: `position` = `(SELECT COALESCE(MAX(position), -1) + 1 FROM contact_items WHERE profile_id = ?)`.
  Faça em 2 passos: primeiro SELECT do próximo position, depois INSERT.
- `updateContactItem` e `deleteContactItem`: `WHERE id = ? AND profile_id = ?`. `rowsAffected === 0` → null/false.
- `reorderContactItems`: `db.batch(ids.map((id, index) => ({ sql: "UPDATE contact_items SET position = ? WHERE id = ? AND profile_id = ?", args: [index, id, profileId] })), "write")`,
  depois retorna `listContactItems(profileId)`.
- `mapContactItem(row)`: `type: String(row.type) as ContactType`, `position: Number(row.position)`.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] 6 funções do contrato exportadas
- [x] Todo UPDATE/DELETE filtra por `profile_id`
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
Made in session T-106 (coder).
- Created src/server/repositories/contact-items.ts with the 6 contract functions: listContactItems, getContactItem, createContactItem, updateContactItem, deleteContactItem, reorderContactItems.
- list: WHERE profile_id = ? ORDER BY position, created_at. get/update/delete: WHERE id = ? AND profile_id = ? (rowsAffected === 0 -> null/false).
- create: 2 steps, first SELECT COALESCE(MAX(position), -1) + 1 then INSERT with the returned position.
- reorder: db.batch with UPDATE position = index per id (filtered by profile_id), then listContactItems(profileId).
- mapContactItem(row): String/Number casts for type and position, following profiles.ts style.
Verification: node .ai/scripts/verify.mjs -> PASS (typecheck/lint/test). No new packages, no extra files.
