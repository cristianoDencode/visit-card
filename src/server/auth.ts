import "server-only";
import type { User } from "@/lib/types";
import { readSessionUserId } from "@/server/session";
import { findUserById } from "@/server/repositories/users";

export async function requireUser(): Promise<User | null> {
  const id = await readSessionUserId();
  if (!id) return null;
  return findUserById(id);
}
