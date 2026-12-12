// Static Pix "copia e cola" (BR Code, EMV QRCPS-MPM) without amount.
// Spec: Manual de Padrões para Iniciação do Pix (Banco Central do Brasil).

function field(id: string, value: string): string {
  return `${id}${value.length.toString().padStart(2, "0")}${value}`;
}

// CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF), as required by the BR Code.
export function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

// BR Code text fields must be plain ASCII; remove accents and symbols.
export function toPixText(text: string, max: number, fallback: string): string {
  const ascii = text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase()
    .slice(0, max)
    .trim();
  return ascii || fallback;
}

export type PixPayloadInput = { key: string; name: string; city?: string };

export function buildPixPayload({ key, name, city = "" }: PixPayloadInput): string {
  const account = field("00", "br.gov.bcb.pix") + field("01", key);
  const body =
    field("00", "01") +
    field("26", account) +
    field("52", "0000") +
    field("53", "986") +
    field("58", "BR") +
    field("59", toPixText(name, 25, "PIX")) +
    field("60", toPixText(city, 15, "BRASIL")) +
    field("62", field("05", "***")) +
    "6304";
  return body + crc16(body);
}
