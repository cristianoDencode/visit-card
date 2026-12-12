import type { ContactType } from "./types";
import { buildContactHref } from "./contact-types";

export type VCardItem = { type: ContactType; label: string; value: string };

export type VCardInput = {
  displayName: string;
  headline?: string;
  items: VCardItem[];
  cardUrl?: string;
};

export function escapeVCardText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/\r?\n/g, "\\n");
}

function phoneLine(item: VCardItem): string {
  const digits = item.value.replace(/\D/g, "");
  return `TEL;TYPE=CELL:+${digits}`;
}

export function buildVCard(input: VCardInput): string {
  const lines: string[] = ["BEGIN:VCARD", "VERSION:3.0"];

  const name = escapeVCardText(input.displayName);
  lines.push(`N:;${name};;;`, `FN:${name}`);

  if (input.headline) {
    lines.push(`TITLE:${escapeVCardText(input.headline)}`);
  }

  const telLines = new Set<string>();

  for (const item of input.items) {
    // Payment data (Pix / bank) is not a contact method: keep it out of the vCard.
    if (item.type === "pix" || item.type === "bank") continue;
    if (item.type === "phone" || item.type === "whatsapp") {
      const line = phoneLine(item);
      if (!telLines.has(line)) {
        telLines.add(line);
        lines.push(line);
      }
      continue;
    }
    if (item.type === "email") {
      lines.push(`EMAIL;TYPE=INTERNET:${item.value}`);
      continue;
    }
    lines.push(`URL:${buildContactHref(item.type, item.value)}`);
  }

  if (input.cardUrl) {
    lines.push(`NOTE:Cartão digital: ${escapeVCardText(input.cardUrl)}`);
  }

  lines.push("END:VCARD");
  return `${lines.join("\r\n")}\r\n`;
}
