import { describe, expect, it } from "vitest";
import { buildPixPayload, crc16, toPixText } from "./pix";

// Example from the "Manual de Padrões para Iniciação do Pix" (BCB).
const BCB_EXAMPLE =
  "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D";

describe("crc16", () => {
  it("matches the CRC-16/CCITT-FALSE check value", () => {
    expect(crc16("123456789")).toBe("29B1");
  });

  it("matches the CRC of the BCB manual example", () => {
    expect(crc16(BCB_EXAMPLE.slice(0, -4))).toBe("1D3D");
  });
});

describe("toPixText", () => {
  it("removes accents and symbols, uppercases and truncates", () => {
    expect(toPixText("José Antônio d'Ávila", 25, "X")).toBe("JOSE ANTONIO DAVILA");
    expect(toPixText("São Gonçalo do Amarante", 15, "X")).toBe("SAO GONCALO DO");
  });

  it("falls back when nothing is left", () => {
    expect(toPixText("✨", 15, "BRASIL")).toBe("BRASIL");
  });
});

describe("buildPixPayload", () => {
  it("builds the same structure as the BCB example", () => {
    const payload = buildPixPayload({
      key: "123e4567-e12b-12d1-a456-426655440000",
      name: "Fulano de Tal",
      city: "Brasília",
    });
    expect(payload).toBe(
      BCB_EXAMPLE.replace("Fulano de Tal", "FULANO DE TAL").slice(0, -4) +
        crc16(BCB_EXAMPLE.replace("Fulano de Tal", "FULANO DE TAL").slice(0, -4)),
    );
  });

  it("ends with a valid CRC and has no line breaks", () => {
    const payload = buildPixPayload({ key: "ana@x.com", name: "Ana" });
    expect(payload.slice(-4)).toBe(crc16(payload.slice(0, -4)));
    expect(payload).toContain("6006BRASIL");
    expect(payload).not.toMatch(/[\r\n]/);
  });
});
