import { z } from "zod";
import { normalizePhone } from "./phone";

// Pix keys and bank details are stored as canonical JSON inside
// contact_items.value (type "pix" / "bank"). Everything here is pure and
// shared by the browser (form hints) and the server (validation).

export const PIX_KEY_TYPES = ["cpf", "cnpj", "email", "phone", "random"] as const;
export type PixKeyType = (typeof PIX_KEY_TYPES)[number];

export const PIX_KEY_TYPE_INFO: Record<PixKeyType, { label: string; placeholder: string; inputMode: "numeric" | "email" | "tel" | "text" }> = {
  cpf: { label: "CPF", placeholder: "000.000.000-00", inputMode: "numeric" },
  cnpj: { label: "CNPJ", placeholder: "00.000.000/0000-00", inputMode: "text" },
  email: { label: "E-mail", placeholder: "voce@email.com", inputMode: "email" },
  phone: { label: "Celular", placeholder: "(21) 99999-8888", inputMode: "tel" },
  random: { label: "Chave aleatória", placeholder: "123e4567-e89b-12d3-a456-426614174000", inputMode: "text" },
};

export const BANK_ACCOUNT_TYPES = ["checking", "savings", "payment"] as const;
export type BankAccountType = (typeof BANK_ACCOUNT_TYPES)[number];

export const BANK_ACCOUNT_TYPE_LABEL: Record<BankAccountType, string> = {
  checking: "Conta corrente",
  savings: "Poupança",
  payment: "Conta de pagamento",
};

export type PixValue = { keyType: PixKeyType; key: string; city: string };
export type BankValue = {
  bank: string;
  agency: string;
  account: string;
  accountType: BankAccountType;
  holder: string;
};

export type CheckResult = { ok: true; value: string } | { ok: false; message: string };

// Control characters would allow line injection in vCard/BR Code payloads.
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
export function hasControlChars(text: string): boolean {
  return CONTROL_CHARS.test(text);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function isValidCpf(digits: string): boolean {
  if (!/^\d{11}$/.test(digits) || /^(\d)\1{10}$/.test(digits)) return false;
  for (const size of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < size; i += 1) sum += Number(digits[i]) * (size + 1 - i);
    const check = ((sum * 10) % 11) % 10;
    if (check !== Number(digits[size])) return false;
  }
  return true;
}

// Supports the alphanumeric CNPJ (Receita Federal, 2026): 12 chars [0-9A-Z]
// followed by 2 numeric check digits. Char value = ASCII code - 48.
export function isValidCnpj(value: string): boolean {
  if (!/^[0-9A-Z]{12}\d{2}$/.test(value) || /^(\d)\1{13}$/.test(value)) return false;
  const weights = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  for (const size of [12, 13]) {
    const w = weights.slice(weights.length - size);
    let sum = 0;
    for (let i = 0; i < size; i += 1) sum += (value.charCodeAt(i) - 48) * w[i];
    const rest = sum % 11;
    const check = rest < 2 ? 0 : 11 - rest;
    if (check !== Number(value[size])) return false;
  }
  return true;
}

export function normalizePixKey(keyType: PixKeyType, raw: string): string {
  const trimmed = raw.trim();
  switch (keyType) {
    case "cpf":
      return trimmed.replace(/\D/g, "");
    case "cnpj":
      return trimmed.toUpperCase().replace(/[^0-9A-Z]/g, "");
    case "email":
      return trimmed.toLowerCase();
    case "phone": {
      const digits = normalizePhone(trimmed);
      return `+${digits}`;
    }
    case "random":
      return trimmed.toLowerCase();
  }
}

export function pixKeyError(keyType: PixKeyType, key: string): string | null {
  switch (keyType) {
    case "cpf":
      return isValidCpf(key) ? null : "CPF inválido";
    case "cnpj":
      return isValidCnpj(key) ? null : "CNPJ inválido";
    case "email":
      return key.length <= 77 && EMAIL_PATTERN.test(key) ? null : "E-mail inválido";
    case "phone":
      return /^\+55\d{10,11}$/.test(key) ? null : "Celular inválido: use DDD + número";
    case "random":
      return UUID_PATTERN.test(key) ? null : "Chave aleatória inválida";
  }
}

const safeText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .min(1, message)
    .max(max, `Máximo de ${max} caracteres`)
    .refine((text) => !hasControlChars(text), "Caracteres inválidos");

const pixInputSchema = z.object({
  keyType: z.enum(PIX_KEY_TYPES, "Escolha o tipo de chave"),
  key: z.string().max(100, "Chave muito longa"),
  city: z
    .string()
    .trim()
    .max(15, "Cidade: máximo de 15 caracteres")
    .refine((text) => !hasControlChars(text), "Caracteres inválidos")
    .default(""),
});

const bankInputSchema = z.object({
  bank: safeText(50, "Informe o banco"),
  agency: z
    .string()
    .transform((text) => text.replace(/[\s.]/g, "").toUpperCase())
    .pipe(z.string().regex(/^\d{1,6}(-[\dX])?$/, "Agência inválida")),
  account: z
    .string()
    .transform((text) => text.replace(/[\s.]/g, "").toUpperCase())
    .pipe(z.string().regex(/^\d{1,15}(-[\dX])?$/, "Conta inválida: use números e dígito (ex.: 12345-6)")),
  accountType: z.enum(BANK_ACCOUNT_TYPES, "Escolha o tipo de conta"),
  holder: safeText(60, "Informe o titular"),
});

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function checkPixValue(raw: string): CheckResult {
  const parsed = pixInputSchema.safeParse(parseJson(raw));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Pix inválido" };
  const { keyType, city } = parsed.data;
  const key = normalizePixKey(keyType, parsed.data.key);
  const error = pixKeyError(keyType, key);
  if (error) return { ok: false, message: error };
  const value: PixValue = { keyType, key, city };
  return { ok: true, value: JSON.stringify(value) };
}

export function checkBankValue(raw: string): CheckResult {
  const parsed = bankInputSchema.safeParse(parseJson(raw));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados bancários inválidos" };
  const { bank, agency, account, accountType, holder } = parsed.data;
  const value: BankValue = { bank, agency, account, accountType, holder };
  return { ok: true, value: JSON.stringify(value) };
}

export function parsePixValue(raw: string): PixValue | null {
  const result = checkPixValue(raw);
  return result.ok ? (JSON.parse(result.value) as PixValue) : null;
}

export function parseBankValue(raw: string): BankValue | null {
  const result = checkBankValue(raw);
  return result.ok ? (JSON.parse(result.value) as BankValue) : null;
}

export function formatPixKey(pix: Pick<PixValue, "keyType" | "key">): string {
  const { keyType, key } = pix;
  if (keyType === "cpf") return key.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
  if (keyType === "cnpj") return key.replace(/^(.{2})(.{3})(.{3})(.{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  if (keyType === "phone") {
    return key.replace(/^\+55(\d{2})(\d{4,5})(\d{4})$/, "+55 ($1) $2-$3");
  }
  return key;
}

export function formatBankSummary(bank: BankValue): string {
  return `${bank.bank} · Ag. ${bank.agency} · ${BANK_ACCOUNT_TYPE_LABEL[bank.accountType]} ${bank.account}`;
}
