import { fail, ok } from "@/lib/http";
import { requireUser } from "@/server/auth";
import { getProfileByUserId } from "@/server/repositories/profiles";
import { deleteShareLink } from "@/server/repositories/share-links";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Ctx) {
  const user = await requireUser();
  if (!user) return fail(401, "UNAUTHORIZED", "Faça login");

  const profile = await getProfileByUserId(user.id);
  if (!profile) return fail(404, "NOT_FOUND", "Perfil não encontrado");

  const { id } = await params;
  const deleted = await deleteShareLink(id, profile.id);
  if (!deleted) return fail(404, "NOT_FOUND", "Link não encontrado");

  return ok({ ok: true });
}
