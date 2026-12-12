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
