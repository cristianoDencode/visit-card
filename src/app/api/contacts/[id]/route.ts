import { fail, ok } from "@/lib/http";
import { contactSchema } from "@/lib/validation";
import { requireUser } from "@/server/auth";
import { getProfileByUserId } from "@/server/repositories/profiles";
import { deleteContactItem, updateContactItem } from "@/server/repositories/contact-items";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const user = await requireUser();
  if (!user) return fail(401, "UNAUTHORIZED", "Faça login");

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "VALIDATION_ERROR", "JSON inválido");
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  const profile = await getProfileByUserId(user.id);
  if (!profile) return fail(404, "NOT_FOUND", "Perfil não encontrado");

  const item = await updateContactItem(profile.id, id, parsed.data);
  if (!item) return fail(404, "NOT_FOUND", "Contato não encontrado");

  return ok(item);
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const user = await requireUser();
  if (!user) return fail(401, "UNAUTHORIZED", "Faça login");

  const { id } = await params;

  const profile = await getProfileByUserId(user.id);
  if (!profile) return fail(404, "NOT_FOUND", "Perfil não encontrado");

  const deleted = await deleteContactItem(profile.id, id);
  if (!deleted) return fail(404, "NOT_FOUND", "Contato não encontrado");

  return ok({ ok: true });
}
