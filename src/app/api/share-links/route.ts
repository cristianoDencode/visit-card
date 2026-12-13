import { fail, ok } from "@/lib/http";
import { getShareUrl } from "@/lib/app-url";
import {
  MAX_ACTIVE_SHARE_LINKS,
  computeExpiresAt,
  generateShareToken,
} from "@/lib/share-link";
import type { ShareLink, ShareLinkView } from "@/lib/types";
import { shareLinkSchema } from "@/lib/validation";
import { requireUser } from "@/server/auth";
import { getProfileByUserId } from "@/server/repositories/profiles";
import {
  countActiveShareLinks,
  createShareLink,
  deleteExpiredShareLinks,
  listActiveShareLinks,
} from "@/server/repositories/share-links";

function toView(link: ShareLink, slug: string): ShareLinkView {
  return { ...link, url: getShareUrl(slug, link.token) };
}

export async function GET() {
  const user = await requireUser();
  if (!user) return fail(401, "UNAUTHORIZED", "Faça login");

  const profile = await getProfileByUserId(user.id);
  if (!profile) return fail(404, "NOT_FOUND", "Perfil não encontrado");

  const links = await listActiveShareLinks(profile.id, new Date().toISOString());
  return ok(links.map((link) => toView(link, profile.slug)));
}

export async function POST(request: Request) {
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

  const parsed = shareLinkSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Dados inválidos");
  }
  const data = parsed.data;

  const now = new Date();
  const nowIso = now.toISOString();
  await deleteExpiredShareLinks(profile.id, nowIso);
  if ((await countActiveShareLinks(profile.id, nowIso)) >= MAX_ACTIVE_SHARE_LINKS) {
    return fail(409, "CONFLICT", "Limite de 50 links ativos. Revogue algum para criar outro.");
  }

  const link = await createShareLink(
    profile.id,
    generateShareToken(),
    data.label,
    computeExpiresAt(data.duration, now),
  );
  return ok(toView(link, profile.slug), 201);
}
