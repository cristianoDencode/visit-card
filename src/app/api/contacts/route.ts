import { fail, ok } from "@/lib/http";
import { contactSchema } from "@/lib/validation";
import { requireUser } from "@/server/auth";
import { getProfileByUserId } from "@/server/repositories/profiles";
import { createContactItem, listContactItems } from "@/server/repositories/contact-items";

export async function GET() {
  const user = await requireUser();
  if (!user) return fail(401, "UNAUTHORIZED", "Faça login");

  const profile = await getProfileByUserId(user.id);
  if (!profile) return fail(404, "NOT_FOUND", "Perfil não encontrado");

  return ok(await listContactItems(profile.id));
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return fail(401, "UNAUTHORIZED", "Faça login");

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

  const list = await listContactItems(profile.id);
  if (list.length >= 30) {
    return fail(400, "LIMIT_REACHED", "Limite de 30 contatos");
  }

  return ok(await createContactItem(profile.id, parsed.data), 201);
}
