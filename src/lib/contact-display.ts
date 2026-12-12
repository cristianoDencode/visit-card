import { getContactTypeInfo } from "./contact-types";
import { formatBankSummary, formatPixKey, parseBankValue, parsePixValue, PIX_KEY_TYPE_INFO } from "./payment";
import { formatPhone } from "./phone";
import type { ContactType } from "./types";

// Human readable title/subtitle of a contact item, shared by the dashboard
// list and the public card.
export function describeContact(item: { type: ContactType; label: string; value: string }): {
  title: string;
  subtitle: string;
} {
  const info = getContactTypeInfo(item.type);
  const title = item.label || info.label;

  switch (info.kind) {
    case "phone":
      return { title, subtitle: formatPhone(item.value) };
    case "handle":
      return { title, subtitle: /^https?:\/\//i.test(item.value) ? item.value : `@${item.value}` };
    case "url":
      return { title, subtitle: item.value.replace(/^https?:\/\//i, "").replace(/\/$/, "") };
    case "pix": {
      const pix = parsePixValue(item.value);
      return {
        title,
        subtitle: pix ? `${PIX_KEY_TYPE_INFO[pix.keyType].label}: ${formatPixKey(pix)}` : "Chave inválida",
      };
    }
    case "bank": {
      const bank = parseBankValue(item.value);
      return { title, subtitle: bank ? formatBankSummary(bank) : "Dados inválidos" };
    }
    default:
      return { title, subtitle: item.value };
  }
}
