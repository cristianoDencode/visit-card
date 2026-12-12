import { fail, ok } from "@/lib/http";
import { reorderSchema } from "@/lib/validation";
import { requireUser } from "@/server/auth";
import { getProfileByUserId } from "@/server/repositories/profiles";
import { listContactItems, reorderContactItems } from "@/server/repositories/contact-items";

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

  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  const ids = parsed.data.ids;
  const current = await listContactItems(profile.id);
  const currentIds = new Set(current.map((item) => item.id));
  const same =
    ids.length === current.length && ids.every((id) => currentIds.has(id));
  if (!same) return fail(400, "VALIDATION_ERROR", "Lista de ids não confere");

  return ok(await reorderContactItems(profile.id, ids));
}
