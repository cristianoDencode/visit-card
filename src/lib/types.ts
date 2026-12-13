export const CONTACT_TYPE_IDS = [
  "phone", "whatsapp", "email", "website",
  "instagram", "linkedin", "facebook", "tiktok", "x", "youtube", "github", "telegram",
  "pix", "bank",
] as const;
export type ContactType = (typeof CONTACT_TYPE_IDS)[number];

export type User = { id: string; email: string; createdAt: string };
export type ProfileVisibility = "public" | "private";
export type Profile = {
  id: string; userId: string; slug: string;
  displayName: string; headline: string; visibility: ProfileVisibility;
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

export type ShareLink = {
  id: string;
  profileId: string;
  token: string;
  label: string;
  createdAt: string;
  expiresAt: string;
  viewCount: number;
  lastViewedAt: string | null;
};

export type ShareLinkView = ShareLink & { url: string };
