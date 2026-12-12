---
title: @libsql/client básico
keywords: libsql createClient execute batch rows args sqlite query insert select update delete rowsAffected Row InValue undefined
---
```ts
import { createClient } from "@libsql/client";
const db = createClient({ url: "file:./data/local.db" });           // local
// prod: createClient({ url: "libsql://x.turso.io", authToken: "..." })
const rs = await db.execute({ sql: "SELECT * FROM t WHERE id = ?", args: [id] });
rs.rows        // array de Row (acesso por nome: row.id)
rs.rowsAffected
await db.batch([{ sql, args }, { sql, args }], "write");   // transação
await db.executeMultiple("CREATE TABLE ...; CREATE INDEX ...;"); // vários comandos sem args (migrations)
```
- args: string | number | bigint | null | boolean | Uint8Array. NUNCA undefined (use `?? null`).
- A pasta do arquivo local precisa existir: `data/` (criar com `fs.mkdirSync("data", { recursive: true })`).
