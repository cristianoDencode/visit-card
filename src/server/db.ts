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

export function isUniqueError(e: unknown): boolean {
  return e instanceof Error && e.message.includes("UNIQUE");
}
