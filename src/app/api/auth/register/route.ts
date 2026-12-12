import { fail, ok } from "@/lib/http";
import { registerSchema } from "@/lib/validation";
import { slugify } from "@/lib/slug";
import { createProfile, findAvailableSlug } from "@/server/repositories/profiles";
import { createUser, findUserByEmail } from "@/server/repositories/users";
import { tooManyAttempts } from "@/server/repositories/rate-limits";
import { clientIp } from "@/server/client-ip";
import { isUniqueError } from "@/server/db";
import { hashPassword } from "@/server/password";
import { createSession } from "@/server/session";

export async function POST(request: Request) {
  // Every attempt counts (success included) so one IP cannot mass-create accounts.
  const key = `register:${clientIp(request)}`;
  if (await tooManyAttempts(key, 10)) {
    return fail(429, "RATE_LIMITED", "Muitas tentativas. Tente novamente em alguns minutos.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "VALIDATION_ERROR", "JSON inválido");
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Dados inválidos");
  }
  const { email, password, displayName } = parsed.data;

  try {
    const existing = await findUserByEmail(email);
    if (existing) return fail(409, "CONFLICT", "E-mail já cadastrado");

    const hash = await hashPassword(password);
    const user = await createUser(email, hash);

    const slug = await findAvailableSlug(slugify(displayName));
    const profile = await createProfile(user.id, slug, displayName);

    await createSession(user.id);

    return ok({ user, profile }, 201);
  } catch (e) {
    if (isUniqueError(e)) return fail(409, "CONFLICT", "E-mail já cadastrado");
    return fail(500, "INTERNAL_ERROR", "Erro interno");
  }
}
