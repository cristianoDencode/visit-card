---
id: T-105
title: Repositório de perfis
epic: E1-banco
agent: coder
depends: [T-104, T-202]
skill: sqlite-repository
estimate: M
---

# T-105 — src/server/repositories/profiles.ts

## Objetivo
CRUD do perfil (1 por usuário) e geração de slug único.

## Ler antes
- `.ai/skills/sqlite-repository/SKILL.md`
- `src/server/repositories/users.ts` (siga o mesmo estilo)
- `.ai/context/data-model.md` (tabela profiles)

## Arquivos
- criar: `src/server/repositories/profiles.ts`

## Contrato
```ts
import "server-only";
export async function createProfile(userId: string, slug: string, displayName: string): Promise<Profile>;
export async function getProfileByUserId(userId: string): Promise<Profile | null>;
export async function getProfileBySlug(slug: string): Promise<Profile | null>;
export async function isSlugTaken(slug: string, exceptProfileId?: string): Promise<boolean>;
export async function findAvailableSlug(base: string): Promise<string>;
export async function updateProfile(
  profileId: string,
  data: { displayName: string; headline: string; slug: string },
): Promise<Profile | null>;
```

## Regras
- `mapProfile(row)` converte snake_case → camelCase (user_id → userId, display_name → displayName, ...).
- `createProfile`: headline `""`, `created_at` = `updated_at` = agora (ISO).
- `isSlugTaken`: `SELECT 1 FROM profiles WHERE slug = ? AND id != ?` (use `exceptProfileId ?? ""`).
- `findAvailableSlug(base)`: tenta `base`, depois `base-2`, `base-3` ... até `base-50`;
  se todos ocupados, `${base}-${crypto.randomUUID().slice(0, 6)}`. Corte `base` para no máx 33 chars antes.
- `updateProfile`: `UPDATE ... SET display_name=?, headline=?, slug=?, updated_at=? WHERE id=?`;
  se `rowsAffected === 0` retorna null; senão retorna o perfil relido.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Todas as funções do contrato exportadas e tipadas
- [x] Nenhum SQL concatena entrada
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `src/server/repositories/profiles.ts` (single new file, style copied from `users.ts` + template).
- `mapProfile(row)` maps snake_case → camelCase with `String(...)` on every field.
- `createProfile`: `headline = ""`, `created_at`/`updated_at` = `new Date().toISOString()`, id = `crypto.randomUUID()`.
- All queries use `?` placeholders in `args` (no concatenation); never pass `undefined` (`exceptProfileId ?? ""`).
- `findAvailableSlug`: trims base to 33 chars, tries `base`, `base-2`..`base-50`, fallback `${base}-${randomUUID().slice(0,6)}`.
- `updateProfile`: UPDATE + `updated_at`; `rowsAffected === 0` → null, else re-read by id and return mapped profile.
- Commands: `node .ai/scripts/verify.mjs` → PASS (typecheck | lint | test). No problems encountered.
