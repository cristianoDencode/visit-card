---
id: T-102
title: Script de migração (npm run db:migrate)
epic: E1-banco
agent: coder
depends: [T-101]
skill: sqlite-repository
estimate: S
---

# T-102 — scripts/migrate.mjs

## Objetivo
`npm run db:migrate` aplica, em ordem, os arquivos de `db/migrations/*.sql` ainda não aplicados.

## Ler antes
- `.ai/rag/chunks/libsql-basics.md`

## Arquivos
- criar: `scripts/migrate.mjs`

## Código de referência (pode usar como está)
```js
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";

const url = process.env.DATABASE_URL || "file:./data/local.db";
if (url.startsWith("file:")) {
  fs.mkdirSync(path.dirname(url.replace("file:", "")), { recursive: true });
}
const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });

await db.execute("CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)");
const applied = new Set((await db.execute("SELECT name FROM _migrations")).rows.map((r) => String(r.name)));

const dir = path.join(process.cwd(), "db", "migrations");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
let count = 0;
for (const file of files) {
  if (applied.has(file)) continue;
  const sql = fs.readFileSync(path.join(dir, file), "utf8");
  await db.executeMultiple(sql);
  await db.execute({ sql: "INSERT INTO _migrations (name, applied_at) VALUES (?, ?)", args: [file, new Date().toISOString()] });
  console.log("aplicada:", file);
  count++;
}
console.log(count ? `${count} migration(s) aplicada(s)` : "banco já atualizado");
db.close();
```

## Passos
1. Crie `scripts/migrate.mjs` com o código acima.
2. Rode `npm run db:migrate` → deve imprimir `aplicada: 001_init.sql`.
3. Rode de novo → deve imprimir `banco já atualizado`.

## Verificação
```bash
npm run db:migrate
node -e "const {createClient}=require('@libsql/client');const db=createClient({url:'file:./data/local.db'});db.execute(\"SELECT name FROM sqlite_master WHERE type='table' ORDER BY name\").then(r=>console.log(r.rows.map(x=>x.name).join(',')))"
```
(deve listar `_migrations,contact_items,profiles,users`)

## Critérios de aceite
- [x] `npm run db:migrate` cria `data/local.db` com as 4 tabelas
- [x] Rodar duas vezes não dá erro (2ª vez: "banco já atualizado")
- [x] `data/local.db` está ignorado pelo git

## Notas de entrega
- Created `scripts/migrate.mjs` (verbatim from task reference): libsql client with `DATABASE_URL` fallback `file:./data/local.db`, table `_migrations` tracks applied files, pending `db/migrations/*.sql` applied sorted via `executeMultiple`.
- Only file created. `package.json` already had `db:migrate` pointing at it; `.gitignore` already had `data/*.db`.
- `npm run db:migrate`: 1st run -> `aplicada: 001_init.sql`; 2nd run -> `banco já atualizado`.
- Verification: sqlite_master -> `_migrations,contact_items,profiles,users`; `node .ai/scripts/verify.mjs` -> PASS.
- No problems encountered.
