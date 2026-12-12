import "server-only";
import { getDb } from "@/server/db";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

let tableEnsured = false;

async function ensureTable(): Promise<void> {
  if (tableEnsured) return;
  await getDb().execute({
    sql: "CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, first_at TEXT NOT NULL)",
    args: [],
  });
  tableEnsured = true;
}

// Returns true when the client already used `max` attempts inside the
// window, and counts the current request. Rows older than the window are
// discarded so the counter restarts by itself.
export async function tooManyAttempts(key: string, max = MAX_ATTEMPTS): Promise<boolean> {
  await ensureTable();
  const now = new Date();
  const cutoff = new Date(now.getTime() - WINDOW_MS).toISOString();

  await getDb().execute({
    sql: "DELETE FROM rate_limits WHERE first_at < ?",
    args: [cutoff],
  });

  const rs = await getDb().execute({
    sql: "SELECT attempts FROM rate_limits WHERE key = ?",
    args: [key],
  });
  const row = rs.rows[0];
  const attempts = row ? Number(row.attempts) : 0;

  if (attempts >= max) return true;

  if (row) {
    await getDb().execute({
      sql: "UPDATE rate_limits SET attempts = ? WHERE key = ?",
      args: [attempts + 1, key],
    });
  } else {
    await getDb().execute({
      sql: "INSERT INTO rate_limits (key, attempts, first_at) VALUES (?, ?, ?)",
      args: [key, 1, now.toISOString()],
    });
  }

  return false;
}

export async function resetAttempts(key: string): Promise<void> {
  await ensureTable();
  await getDb().execute({
    sql: "DELETE FROM rate_limits WHERE key = ?",
    args: [key],
  });
}
