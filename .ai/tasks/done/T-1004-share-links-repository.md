---
id: T-1004
title: Repositório share-links
epic: E10-private-share
agent: coder
depends: [T-1003]
skill: sqlite-repository
estimate: M
---

# T-1004 — Repositório `share-links.ts`

## Objetivo
Existe `src/server/repositories/share-links.ts` com SQL puro para criar, listar, validar, contar acesso
e apagar links. Ninguém usa ainda (as rotas vêm depois).

## Ler antes (máx 4)
- `.ai/context/data-model.md` (seção "Compartilhamento privado")
- `src/server/repositories/sessions.ts` (estilo curto)
- `src/server/repositories/profiles.ts` (só `mapProfile` e `createProfile`, para o estilo de map)

## Arquivos
- criar: `src/server/repositories/share-links.ts`

## Passos
1. Crie o arquivo com o código abaixo (copie igual; ele é o contrato usado pelas próximas tarefas).
2. `node .ai/scripts/verify.mjs`.
3. Teste rápido manual (opcional): não há rota ainda; só o typecheck/lint precisam passar.

## Código de referência
```ts
import "server-only";
import type { Row } from "@libsql/client";
import { getDb } from "@/server/db";
import type { ShareLink } from "@/lib/types";

function mapShareLink(row: Row): ShareLink {
  return {
    id: String(row.id),
    profileId: String(row.profile_id),
    token: String(row.token),
    label: String(row.label),
    createdAt: String(row.created_at),
    expiresAt: String(row.expires_at),
    viewCount: Number(row.view_count),
    lastViewedAt: row.last_viewed_at === null ? null : String(row.last_viewed_at),
  };
}

export async function createShareLink(
  profileId: string,
  token: string,
  label: string,
  expiresAt: string,
): Promise<ShareLink> {
  const link: ShareLink = {
    id: crypto.randomUUID(),
    profileId,
    token,
    label,
    createdAt: new Date().toISOString(),
    expiresAt,
    viewCount: 0,
    lastViewedAt: null,
  };
  await getDb().execute({
    sql: "INSERT INTO share_links (id, profile_id, token, label, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)",
    args: [link.id, link.profileId, link.token, link.label, link.createdAt, link.expiresAt],
  });
  return link;
}

// Active links of the profile, newest first.
export async function listActiveShareLinks(profileId: string, nowIso: string): Promise<ShareLink[]> {
  const rs = await getDb().execute({
    sql: "SELECT * FROM share_links WHERE profile_id = ? AND expires_at > ? ORDER BY created_at DESC",
    args: [profileId, nowIso],
  });
  return rs.rows.map(mapShareLink);
}

export async function countActiveShareLinks(profileId: string, nowIso: string): Promise<number> {
  const rs = await getDb().execute({
    sql: "SELECT COUNT(*) AS n FROM share_links WHERE profile_id = ? AND expires_at > ?",
    args: [profileId, nowIso],
  });
  return Number(rs.rows[0]?.n ?? 0);
}

// Owner lookup (QR of one link). Returns expired links too: the caller checks expiresAt.
export async function findShareLink(id: string, profileId: string): Promise<ShareLink | null> {
  const rs = await getDb().execute({
    sql: "SELECT * FROM share_links WHERE id = ? AND profile_id = ?",
    args: [id, profileId],
  });
  const row = rs.rows[0];
  return row ? mapShareLink(row) : null;
}

export async function isShareTokenValid(profileId: string, token: string, nowIso: string): Promise<boolean> {
  const rs = await getDb().execute({
    sql: "SELECT 1 FROM share_links WHERE profile_id = ? AND token = ? AND expires_at > ?",
    args: [profileId, token, nowIso],
  });
  return rs.rows.length > 0;
}

// Counts one visit of the public page. Stores no visitor data.
export async function recordShareLinkView(token: string, nowIso: string): Promise<void> {
  await getDb().execute({
    sql: "UPDATE share_links SET view_count = view_count + 1, last_viewed_at = ? WHERE token = ? AND expires_at > ?",
    args: [nowIso, token, nowIso],
  });
}

export async function deleteShareLink(id: string, profileId: string): Promise<boolean> {
  const rs = await getDb().execute({
    sql: "DELETE FROM share_links WHERE id = ? AND profile_id = ?",
    args: [id, profileId],
  });
  return rs.rowsAffected > 0;
}

export async function deleteExpiredShareLinks(profileId: string, nowIso: string): Promise<void> {
  await getDb().execute({
    sql: "DELETE FROM share_links WHERE profile_id = ? AND expires_at <= ?",
    args: [profileId, nowIso],
  });
}
```

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `src/server/repositories/share-links.ts` existe, começa com `import "server-only";` e exporta as 8 funções acima
- [x] todas as queries filtram por `profile_id` (exceto `recordShareLinkView`, que usa o token único)
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- Created `src/server/repositories/share-links.ts` with the 8 functions of the task contract (all scoped by profile_id except recordShareLinkView, by unique token).
- verify PASS; SQL exercised end-to-end in T-1007.
