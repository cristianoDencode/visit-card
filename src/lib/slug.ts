export const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

const MAX_SLUG_LENGTH = 40;
const MIN_SLUG_LENGTH = 3;
const FALLBACK_SLUG = "card";

export function slugify(input: string): string {
  const slug = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, "");

  if (slug.length < MIN_SLUG_LENGTH) return FALLBACK_SLUG;
  return slug;
}

export function isValidSlug(slug: string): boolean {
  return SLUG_REGEX.test(slug);
}
