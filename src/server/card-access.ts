import "server-only";
import type { Profile, PublicCard } from "@/lib/types";
import { SHARE_TOKEN_REGEX } from "@/lib/share-link";
import { getProfileBySlug, getPublicCardBySlug } from "@/server/repositories/profiles";
import { isShareTokenValid } from "@/server/repositories/share-links";
import { readSessionUserId } from "@/server/session";

export type CardAccess =
  | { status: "ok"; card: PublicCard; via: "public" | "token" | "owner" }
  | { status: "denied" }
  | { status: "not_found" };

async function privateVia(profile: Profile, token: string | null): Promise<"token" | "owner" | null> {
  if (token && SHARE_TOKEN_REGEX.test(token)) {
    if (await isShareTokenValid(profile.id, token, new Date().toISOString())) return "token";
  }
  const userId = await readSessionUserId();
  return userId === profile.userId ? "owner" : null;
}

export async function getCardAccess(slug: string, token: string | null): Promise<CardAccess> {
  const profile = await getProfileBySlug(slug.toLowerCase());
  if (!profile) return { status: "not_found" };

  let via: "public" | "token" | "owner" = "public";
  if (profile.visibility === "private") {
    const found = await privateVia(profile, token);
    if (!found) return { status: "denied" };
    via = found;
  }

  const card = await getPublicCardBySlug(profile.slug);
  if (!card) return { status: "not_found" };
  return { status: "ok", card, via };
}
