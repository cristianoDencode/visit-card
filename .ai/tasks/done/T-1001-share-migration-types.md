---
id: T-1001
title: Migration 003 + tipos + visibility no repositório de perfis
epic: E10-private-share
agent: coder
depends: []
skill: sqlite-repository
estimate: S
---

# T-1001 — Migration share_links + visibility

## Objetivo
O banco ganha a coluna `profiles.visibility` e a tabela `share_links`. Os tipos TypeScript e o
repositório de perfis passam a conhecer `visibility`. Nada muda para o usuário ainda.

## Ler antes (máx 4)
- `.ai/context/data-model.md` (seção "Compartilhamento privado")
- `src/lib/types.ts`
- `src/server/repositories/profiles.ts`

## Arquivos
- criar: `db/migrations/003_share_links.sql`
- editar: `src/lib/types.ts`
- editar: `src/server/repositories/profiles.ts`
- editar (só se o typecheck reclamar de `visibility` faltando): arquivos `*.test.ts` que montam um `Profile`

## Passos
1. Crie `db/migrations/003_share_links.sql` com o SQL EXATO da seção "Compartilhamento privado" de `data-model.md`.
2. Rode `npm run db:migrate` → deve imprimir `aplicada: 003_share_links.sql`.
3. Em `src/lib/types.ts`: adicione `ProfileVisibility`, `ShareLink`, `ShareLinkView` (código abaixo) e o campo
   `visibility: ProfileVisibility;` no tipo `Profile` (depois de `headline`).
4. Em `profiles.ts`:
   - `mapProfile`: `visibility: row.visibility === "private" ? "private" : "public",`
   - `createProfile`: no objeto `profile` adicione `visibility: "public",` (o INSERT NÃO muda: o banco usa o DEFAULT).
   - adicione a função `setProfileVisibility` (código abaixo) no fim do arquivo.
5. `node .ai/scripts/verify.mjs`.

## Código de referência
```ts
// src/lib/types.ts
export type ProfileVisibility = "public" | "private";

export type ShareLink = {
  id: string;
  profileId: string;
  token: string;
  label: string;
  createdAt: string;
  expiresAt: string;
  viewCount: number;
  lastViewedAt: string | null;
};

export type ShareLinkView = ShareLink & { url: string };
```
```ts
// src/server/repositories/profiles.ts (fim do arquivo)
export async function setProfileVisibility(
  profileId: string,
  visibility: ProfileVisibility,
): Promise<Profile | null> {
  const rs = await getDb().execute({
    sql: "UPDATE profiles SET visibility = ?, updated_at = ? WHERE id = ?",
    args: [visibility, new Date().toISOString(), profileId],
  });
  if (rs.rowsAffected === 0) return null;
  const found = await getDb().execute({ sql: "SELECT * FROM profiles WHERE id = ?", args: [profileId] });
  const row = found.rows[0];
  return row ? mapProfile(row) : null;
}
```
Lembre de importar `ProfileVisibility` junto com `Profile` em `profiles.ts`.

## Verificação
```bash
npm run db:migrate
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `db/migrations/003_share_links.sql` existe e `npm run db:migrate` aplicou (rodar de novo diz "banco já atualizado")
- [x] `Profile` tem `visibility`; `ShareLink` e `ShareLinkView` exportados de `src/lib/types.ts`
- [x] `mapProfile` lê `visibility`; `setProfileVisibility` existe
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- Created `db/migrations/003_share_links.sql` (profiles.visibility + share_links); `npm run db:migrate` applied, 2nd run: "banco já atualizado".
- `src/lib/types.ts`: ProfileVisibility, Profile.visibility, ShareLink, ShareLinkView.
- `profiles.ts`: mapProfile reads visibility, createProfile sets "public", new setProfileVisibility.
- verify PASS.
