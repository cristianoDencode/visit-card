import "server-only";
import { getDb } from "@/server/db";

export async function createSessionRow(sessionId: string, userId: string, expiresAt: string): Promise<void> {
  await getDb().execute({
    sql: "INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
    args: [sessionId, userId, new Date().toISOString(), expiresAt],
  });
}

export async function findSessionUserId(sessionId: string): Promise<string | null> {
  const rs = await getDb().execute({
    sql: "SELECT user_id FROM sessions WHERE id = ?",
    args: [sessionId],
  });
  const row = rs.rows[0];
  return row ? String(row.user_id) : null;
}

export async function deleteSessionRow(sessionId: string): Promise<void> {
  await getDb().execute({
    sql: "DELETE FROM sessions WHERE id = ?",
    args: [sessionId],
  });
}
