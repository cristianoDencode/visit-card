import { ok } from "@/lib/http";
import { deleteSession } from "@/server/session";

export async function POST() {
  await deleteSession();
  return ok({ ok: true });
}
