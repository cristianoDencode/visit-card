import { fail, ok } from "@/lib/http";
import { visibilitySchema } from "@/lib/validation";
import { requireUser } from "@/server/auth";
import { getProfileByUserId, setProfileVisibility } from "@/server/repositories/profiles";

export async function PUT(request: Request) {
  const user = await requireUser();
  if (!user) return fail(401, "UNAUTHORIZED", "Faça login");

  const profile = await getProfileByUserId(user.id);
  if (!profile) return fail(404, "NOT_FOUND", "Perfil não encontrado");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "VALIDATION_ERROR", "JSON inválido");
  }

  const parsed = visibilitySchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  const updated = await setProfileVisibility(profile.id, parsed.data.visibility);
  if (!updated) return fail(404, "NOT_FOUND", "Perfil não encontrado");
  return ok(updated);
}
