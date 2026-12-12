---
name: sqlite-repository
description: Acesso ao banco SQLite/libSQL com @libsql/client e SQL puro; criar repositórios, migrations e mapear linhas para tipos. Use em tarefas de banco (db/, src/server/db.ts, src/server/repositories).
---

# Banco: @libsql/client + SQL puro

## Cliente (`src/server/db.ts`)
```ts
import "server-only";
import { createClient, type Client } from "@libsql/client";

let client: Client | null = null;
export function getDb(): Client {
  if (!client) {
    client = createClient({
      url: process.env.DATABASE_URL ?? "file:./data/local.db",
      authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
    });
  }
  return client;
}
```

## Consultas
```ts
const db = getDb();
const rs = await db.execute({ sql: "SELECT * FROM users WHERE email = ?", args: [email] });
const row = rs.rows[0];            // undefined se não achou
// rs.rows é array de objetos: row.email, row.password_hash ...
await db.execute({ sql: "INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)",
  args: [id, email, hash, now] });
// várias operações atômicas:
await db.batch([{ sql: "...", args: [...] }, { sql: "...", args: [...] }], "write");
```
- `args` aceita string, number, null. NÃO passe `undefined` (use `null`).
- `rs.rowsAffected` diz quantas linhas mudaram (útil em UPDATE/DELETE para 404).

## Mapear linha → tipo
```ts
import type { Row } from "@libsql/client";
function mapUser(row: Row): User {
  return { id: String(row.id), email: String(row.email), createdAt: String(row.created_at) };
}
```

## Repositório
Template: `.ai/templates/code/repository.ts.txt`. Um arquivo por tabela em `src/server/repositories/`.
Funções exportadas, async, nomes claros. Sem lógica HTTP (nada de Response aqui).

## Erro de UNIQUE
```ts
export function isUniqueError(e: unknown): boolean {
  return e instanceof Error && e.message.includes("UNIQUE");
}
```
Na rota: `if (isUniqueError(e)) return fail(409, "CONFLICT", "Já existe");`

## Migrations
- SQL em `db/migrations/NNN_nome.sql`. `npm run db:migrate` aplica as que faltam (tabela `_migrations`).
- Nunca edite migration já aplicada: crie outra.
- Não confie em `ON DELETE CASCADE` (as foreign keys podem estar desligadas no SQLite):
  ao apagar um perfil, apague os `contact_items` no mesmo `db.batch`.
