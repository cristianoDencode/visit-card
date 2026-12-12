import { fail, ok } from "@/lib/http";
import { profileSchema } from "@/lib/validation";
import { isUniqueError } from "@/server/db";
import { requireUser } from "@/server/auth";
import { getProfileByUserId, isSlugTaken, updateProfile } from "@/server/repositories/profiles";

export async function GET() {
  const user = await requireUser();
  if (!user) return fail(401, "UNAUTHORIZED", "Faça login");

  const profile = await getProfileByUserId(user.id);
  if (!profile) return fail(404, "NOT_FOUND", "Perfil não encontrado");

  return ok(profile);
}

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

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Dados inválidos");
  }
  const data = parsed.data;

  if (await isSlugTaken(data.slug, profile.id)) {
    return fail(409, "CONFLICT", "Este link já está in uso");
  }

  try {
    const updated = await updateProfile(profile.id, data);
    if (!updated) return fail(404, "NOT_FOUND", "Perfil não encontrado");
    return ok(updated);
  } catch (e) {
    if (isUniqueError(e)) return fail(409, "CONFLICT", "Este link já está in uso");
    return fail(500, "INTERNAL_ERROR", "Erro interno");
  }
}
