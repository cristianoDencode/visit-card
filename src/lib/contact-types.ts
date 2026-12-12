import { isValidPhone, normalizePhone } from "./phone";
import { checkBankValue, checkPixValue, hasControlChars, type CheckResult } from "./payment";
import type { ContactType } from "./types";

export type ContactKind = "phone" | "email" | "url" | "handle" | "pix" | "bank";
export type ContactGroup = "contact" | "social" | "payment";

export type ContactTypeInfo = {
  type: ContactType;
  label: string;
  icon: string;
  placeholder: string;
  kind: ContactKind;
  group: ContactGroup;
  baseUrl?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HANDLE_PATTERN = /^[A-Za-z0-9._-]{1,60}$/;
const HTTP_PREFIX_PATTERN = /^https?:\/\//i;

function isHttpUrl(value: string): boolean {
  if (!HTTP_PREFIX_PATTERN.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export const CONTACT_TYPES: ContactTypeInfo[] = [
  {
    type: "phone",
    label: "Telefone",
    icon: "📞",
    placeholder: "(21) 99999-8888",
    kind: "phone",
    group: "contact",
  },
  {
    type: "whatsapp",
    label: "WhatsApp",
    icon: "💬",
    placeholder: "(21) 99999-8888",
    kind: "phone",
    group: "contact",
  },
  {
    type: "email",
    label: "E-mail",
    icon: "✉️",
    placeholder: "voce@email.com",
    kind: "email",
    group: "contact",
  },
  {
    type: "website",
    label: "Site",
    icon: "🌐",
    placeholder: "https://...",
    kind: "url",
    group: "contact",
  },
  {
    type: "instagram",
    label: "Instagram",
    icon: "📸",
    placeholder: "seuusuario",
    kind: "handle",
    group: "social",
    baseUrl: "https://instagram.com/",
  },
  {
    type: "linkedin",
    label: "LinkedIn",
    icon: "💼",
    placeholder: "seuusuario",
    kind: "handle",
    group: "social",
    baseUrl: "https://www.linkedin.com/in/",
  },
  {
    type: "facebook",
    label: "Facebook",
    icon: "📘",
    placeholder: "seuusuario",
    kind: "handle",
    group: "social",
    baseUrl: "https://facebook.com/",
  },
  {
    type: "tiktok",
    label: "TikTok",
    icon: "🎵",
    placeholder: "seuusuario",
    kind: "handle",
    group: "social",
    baseUrl: "https://www.tiktok.com/@",
  },
  {
    type: "x",
    label: "X",
    icon: "✖️",
    placeholder: "seuusuario",
    kind: "handle",
    group: "social",
    baseUrl: "https://x.com/",
  },
  {
    type: "youtube",
    label: "YouTube",
    icon: "▶️",
    placeholder: "seuusuario",
    kind: "handle",
    group: "social",
    baseUrl: "https://www.youtube.com/@",
  },
  {
    type: "github",
    label: "GitHub",
    icon: "🐙",
    placeholder: "seuusuario",
    kind: "handle",
    group: "social",
    baseUrl: "https://github.com/",
  },
  {
    type: "telegram",
    label: "Telegram",
    icon: "✈️",
    placeholder: "seuusuario",
    kind: "handle",
    group: "social",
    baseUrl: "https://t.me/",
  },
  {
    type: "pix",
    label: "Pix",
    icon: "💠",
    placeholder: "Sua chave Pix",
    kind: "pix",
    group: "payment",
  },
  {
    type: "bank",
    label: "Dados bancários",
    icon: "🏦",
    placeholder: "Banco, agência e conta",
    kind: "bank",
    group: "payment",
  },
];

const INFO_BY_TYPE = new Map<ContactType, ContactTypeInfo>(
  CONTACT_TYPES.map((info) => [info.type, info]),
);

export function getContactTypeInfo(type: ContactType): ContactTypeInfo {
  const info = INFO_BY_TYPE.get(type);
  if (!info) throw new Error(`unknown contact type: ${type}`);
  return info;
}

export function normalizeContactValue(type: ContactType, raw: string): string {
  const info = getContactTypeInfo(type);

  if (info.kind === "pix" || info.kind === "bank") {
    const checked = info.kind === "pix" ? checkPixValue(raw) : checkBankValue(raw);
    return checked.ok ? checked.value : raw;
  }

  if (info.kind === "phone") return normalizePhone(raw);

  if (info.kind === "email") return raw.trim().toLowerCase();

  if (info.kind === "url") {
    const trimmed = raw.trim();
    return HTTP_PREFIX_PATTERN.test(trimmed) ? trimmed : `https://${trimmed}`;
  }

  const trimmed = raw.trim();
  if (HTTP_PREFIX_PATTERN.test(trimmed)) return trimmed;
  return trimmed.replace(/^@+/, "");
}

export function isValidContactValue(type: ContactType, value: string): boolean {
  const info = getContactTypeInfo(type);

  if (hasControlChars(value)) return false;
  if (info.kind === "pix") return checkPixValue(value).ok;
  if (info.kind === "bank") return checkBankValue(value).ok;

  if (info.kind === "phone") return isValidPhone(value);
  if (info.kind === "email") return EMAIL_PATTERN.test(value);
  if (info.kind === "url") return isHttpUrl(value);
  return isHttpUrl(value) || HANDLE_PATTERN.test(value);
}

// Normalizes and validates in one step, with a message the user can act on.
export function checkContactValue(type: ContactType, raw: string): CheckResult {
  const info = getContactTypeInfo(type);
  if (info.kind === "pix") return checkPixValue(raw);
  if (info.kind === "bank") return checkBankValue(raw);
  const value = normalizeContactValue(type, raw);
  return isValidContactValue(type, value)
    ? { ok: true, value }
    : { ok: false, message: "Valor inválido para este tipo de contato" };
}

// Payment items (pix/bank) have no link: returns "".
export function buildContactHref(type: ContactType, value: string): string {
  const info = getContactTypeInfo(type);

  if (info.kind === "pix" || info.kind === "bank") return "";

  if (info.type === "phone") return `tel:+${value}`;
  if (info.type === "whatsapp") return `https://wa.me/${value}`;
  if (info.kind === "email") return `mailto:${value}`;
  if (info.kind === "url") return value;
  return HTTP_PREFIX_PATTERN.test(value) ? value : `${info.baseUrl ?? ""}${value}`;
}
