const BR_DDI = "55";
const LOCAL_DIGITS_MIN = 10;
const LOCAL_DIGITS_MAX = 11;

export function normalizePhone(input: string): string {
  const trimmed = input.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");

  if (!hasPlus && digits.length >= LOCAL_DIGITS_MIN && digits.length <= LOCAL_DIGITS_MAX) {
    return `${BR_DDI}${digits}`;
  }
  return digits;
}

export function isValidPhone(digits: string): boolean {
  return /^\d{10,15}$/.test(digits);
}

export function formatPhone(digits: string): string {
  const isBr = digits.startsWith(BR_DDI) && (digits.length === 12 || digits.length === 13);
  if (!isBr) return `+${digits}`;

  const ddd = digits.slice(BR_DDI.length, BR_DDI.length + 2);
  const number = digits.slice(BR_DDI.length + 2);
  const head = number.slice(0, number.length - 4);
  const tail = number.slice(number.length - 4);

  return `+${BR_DDI} (${ddd}) ${head}-${tail}`;
}
