import { fail, ok } from "@/lib/http";
import { loginSchema } from "@/lib/validation";
import { findUserByEmail } from "@/server/repositories/users";
import { resetAttempts, tooManyAttempts } from "@/server/repositories/rate-limits";
import { verifyPassword } from "@/server/password";
import { createSession } from "@/server/session";
import { clientIp } from "@/server/client-ip";

// Hash dummy: sempre rod a bcrypt compare, even when the user does not exist,
// so as not to reveal in the response time the existence of the email (user enumeration).
const NONEXISTENT_USER_HASH = "$2b$10$NYqW3iGYe5ihufp9Q/l8e.dxsKXkau9Y4XwTg3ten7L3u8LmVr05G";

export async function POST(request: Request) {
  const key = `login:${clientIp(request)}`;
  if (await tooManyAttempts(key, 10)) {
    return fail(429, "RATE_LIMITED", "Muitas tentativas. Tente novamente em alguns minutos.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "VALIDATION_ERROR", "JSON inválido");
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Dados inválidos");
  }
  const { email, password } = parsed.data;

  // Per-account limit: stops brute force spread across many IPs / forged headers.
  const emailKey = `login-email:${email}`;
  if (await tooManyAttempts(emailKey)) {
    return fail(429, "RATE_LIMITED", "Muitas tentativas. Tente novamente em alguns minutos.");
  }

  const user = await findUserByEmail(email);
  const passwordOk = await verifyPassword(
    password,
    user ? user.passwordHash : NONEXISTENT_USER_HASH,
  );
  if (!user || !passwordOk) {
    return fail(401, "INVALID_CREDENTIALS", "E-mail ou senha inválidos");
  }

  await createSession(user.id);
  await resetAttempts(key);
  await resetAttempts(emailKey);

  return ok({ user: { id: user.id, email: user.email, createdAt: user.createdAt } });
}
