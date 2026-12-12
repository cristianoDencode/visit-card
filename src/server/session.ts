import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import {
  createSessionRow,
  deleteSessionRow,
  findSessionUserId,
} from "@/server/repositories/sessions";

const COOKIE = "vc_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 dias

function key(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET ausente ou curto (min 32)");
  return new TextEncoder().encode(secret);
}

async function readClaims(): Promise<{ userId: string; sessionId: string } | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    const userId = typeof payload.sub === "string" ? payload.sub : "";
    const sessionId = typeof payload.jti === "string" ? payload.jti : "";
    if (!userId || !sessionId) return null;
    return { userId, sessionId };
  } catch {
    return null;
  }
}

export async function createSession(userId: string): Promise<void> {
  const sessionId = crypto.randomUUID();
  const token = await new SignJWT({ sub: userId, jti: sessionId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key());
  const expiresAt = new Date(Date.now() + MAX_AGE * 1000).toISOString();
  await createSessionRow(sessionId, userId, expiresAt);
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function readSessionUserId(): Promise<string | null> {
  const claims = await readClaims();
  if (!claims) return null;
  const owner = await findSessionUserId(claims.sessionId);
  return owner === claims.userId ? owner : null;
}

export async function deleteSession(): Promise<void> {
  const claims = await readClaims();
  if (claims) await deleteSessionRow(claims.sessionId);
  const store = await cookies();
  store.delete(COOKIE);
}
