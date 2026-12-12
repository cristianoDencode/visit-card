import "server-only";
import type { Row } from "@libsql/client";
import { getDb } from "@/server/db";
import type { User } from "@/lib/types";

export type UserWithHash = User & { passwordHash: string };

function mapUser(row: Row): User {
  return {
    id: String(row.id),
    email: String(row.email),
    createdAt: String(row.created_at),
  };
}

export async function findUserByEmail(email: string): Promise<UserWithHash | null> {
  const rs = await getDb().execute({
    sql: "SELECT * FROM users WHERE email = ?",
    args: [email],
  });
  const row = rs.rows[0];
  if (!row) return null;
  return { ...mapUser(row), passwordHash: String(row.password_hash) };
}

export async function findUserById(id: string): Promise<User | null> {
  const rs = await getDb().execute({
    sql: "SELECT id, email, created_at FROM users WHERE id = ?",
    args: [id],
  });
  const row = rs.rows[0];
  return row ? mapUser(row) : null;
}

export async function createUser(email: string, passwordHash: string): Promise<User> {
  const user: User = { id: crypto.randomUUID(), email, createdAt: new Date().toISOString() };
  await getDb().execute({
    sql: "INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)",
    args: [user.id, user.email, passwordHash, user.createdAt],
  });
  return user;
}
