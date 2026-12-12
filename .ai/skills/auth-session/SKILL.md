---
name: auth-session
description: Autenticação com e-mail/senha - hash bcryptjs, sessão JWT (jose) em cookie httpOnly, requireUser e proteção do dashboard. Use em tarefas de login, cadastro, logout e rotas privadas.
---

# Auth

## Senha (`src/server/password.ts`)
```ts
import "server-only";
import bcrypt from "bcryptjs";
export async function hashPassword(plain: string): Promise<string> { return bcrypt.hash(plain, 10); }
export async function verifyPassword(plain: string, hash: string): Promise<boolean> { return bcrypt.compare(plain, hash); }
```

## Sessão (`src/server/session.ts`)
```ts
import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE = "vc_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 dias

function key(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET ausente ou curto (min 32)");
  return new TextEncoder().encode(secret);
}

export async function createSession(userId: string): Promise<void> {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key());
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function readSessionUserId(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch { return null; }
}

export async function deleteSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}
```

## requireUser (`src/server/auth.ts`)
```ts
import "server-only";
export async function requireUser(): Promise<User | null> {
  const id = await readSessionUserId();
  if (!id) return null;
  return findUserById(id);
}
```

## Proteger páginas
`src/app/dashboard/layout.tsx` (Server Component):
```tsx
const user = await requireUser();
if (!user) redirect("/login");   // import { redirect } from "next/navigation";
```

## Segurança
- Login com erro → SEMPRE a mesma mensagem: "E-mail ou senha inválidos" (não revele se o e-mail existe).
- E-mail: `trim().toLowerCase()` antes de salvar/buscar.
- Nunca retorne `password_hash` na API.
