export const CONTACT_TYPE_IDS = [
  "phone", "whatsapp", "email", "website",
  "instagram", "linkedin", "facebook", "tiktok", "x", "youtube", "github", "telegram",
  "pix", "bank",
] as const;
export type ContactType = (typeof CONTACT_TYPE_IDS)[number];

export type User = { id: string; email: string; createdAt: string };
export type Profile = {
  id: string; userId: string; slug: string;
  displayName: string; headline: string;
  createdAt: string; updatedAt: string;
};
export type ContactItem = {
  id: string; profileId: string; type: ContactType;
  label: string; value: string; position: number; createdAt: string;
};
export type PublicCard = {
  slug: string; displayName: string; headline: string;
  items: Array<Pick<ContactItem, "id" | "type" | "label" | "value">>;
};
