import "server-only";
import type { Row } from "@libsql/client";
import { getDb } from "@/server/db";
import { listContactItems } from "./contact-items";
import type { Profile, ProfileVisibility, PublicCard } from "@/lib/types";

function mapProfile(row: Row): Profile {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    slug: String(row.slug),
    displayName: String(row.display_name),
    headline: String(row.headline),
    visibility: row.visibility === "private" ? "private" : "public",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function createProfile(
  userId: string,
  slug: string,
  displayName: string,
): Promise<Profile> {
  const now = new Date().toISOString();
  const profile: Profile = {
    id: crypto.randomUUID(),
    userId,
    slug,
    displayName,
    headline: "",
    visibility: "public",
    createdAt: now,
    updatedAt: now,
  };
  await getDb().execute({
    sql: "INSERT INTO profiles (id, user_id, slug, display_name, headline, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    args: [profile.id, profile.userId, profile.slug, profile.displayName, profile.headline, profile.createdAt, profile.updatedAt],
  });
  return profile;
}

export async function getProfileByUserId(userId: string): Promise<Profile | null> {
  const rs = await getDb().execute({
    sql: "SELECT * FROM profiles WHERE user_id = ?",
    args: [userId],
  });
  const row = rs.rows[0];
  return row ? mapProfile(row) : null;
}

export async function getProfileBySlug(slug: string): Promise<Profile | null> {
  const rs = await getDb().execute({
    sql: "SELECT * FROM profiles WHERE slug = ?",
    args: [slug],
  });
  const row = rs.rows[0];
  return row ? mapProfile(row) : null;
}

export async function isSlugTaken(slug: string, exceptProfileId?: string): Promise<boolean> {
  const rs = await getDb().execute({
    sql: "SELECT 1 FROM profiles WHERE slug = ? AND id != ?",
    args: [slug, exceptProfileId ?? ""],
  });
  return rs.rows.length > 0;
}

export async function findAvailableSlug(base: string): Promise<string> {
  const root = base.slice(0, 33);
  for (let n = 1; n <= 50; n += 1) {
    const candidate = n === 1 ? root : `${root}-${n}`;
    if (!(await isSlugTaken(candidate))) return candidate;
  }
  return `${root}-${crypto.randomUUID().slice(0, 6)}`;
}

export async function updateProfile(
  profileId: string,
  data: { displayName: string; headline: string; slug: string },
): Promise<Profile | null> {
  const rs = await getDb().execute({
    sql: "UPDATE profiles SET display_name = ?, headline = ?, slug = ?, updated_at = ? WHERE id = ?",
    args: [data.displayName, data.headline, data.slug, new Date().toISOString(), profileId],
  });
  if (rs.rowsAffected === 0) return null;
  const found = await getDb().execute({
    sql: "SELECT * FROM profiles WHERE id = ?",
    args: [profileId],
  });
  const row = found.rows[0];
  return row ? mapProfile(row) : null;
}

export async function getPublicCardBySlug(slug: string): Promise<PublicCard | null> {
  const profile = await getProfileBySlug(slug.toLowerCase());
  if (!profile) return null;
  const items = await listContactItems(profile.id);
  return {
    slug: profile.slug,
    displayName: profile.displayName,
    headline: profile.headline,
    items: items.map(({ id, type, label, value }) => ({ id, type, label, value })),
  };
}

export async function setProfileVisibility(
  profileId: string,
  visibility: ProfileVisibility,
): Promise<Profile | null> {
  const rs = await getDb().execute({
    sql: "UPDATE profiles SET visibility = ?, updated_at = ? WHERE id = ?",
    args: [visibility, new Date().toISOString(), profileId],
  });
  if (rs.rowsAffected === 0) return null;
  const found = await getDb().execute({ sql: "SELECT * FROM profiles WHERE id = ?", args: [profileId] });
  const row = found.rows[0];
  return row ? mapProfile(row) : null;
}
