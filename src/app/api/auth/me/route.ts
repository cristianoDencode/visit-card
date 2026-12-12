import { fail, ok } from "@/lib/http";
import { requireUser } from "@/server/auth";
import { getProfileByUserId } from "@/server/repositories/profiles";

export async function GET() {
  const user = await requireUser();
  if (!user) return fail(401, "UNAUTHORIZED", "Faça login");

  const profile = await getProfileByUserId(user.id);
  return ok({ user, profile });
}
