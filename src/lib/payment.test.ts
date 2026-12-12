import { describe, expect, it } from "vitest";
import {
  checkBankValue,
  checkPixValue,
  formatPixKey,
  isValidCnpj,
  isValidCpf,
  parseBankValue,
  parsePixValue,
} from "./payment";

const pix = (data: Record<string, unknown>) => JSON.stringify(data);

describe("isValidCpf / isValidCnpj", () => {
  it("validates CPF check digits", () => {
    expect(isValidCpf("52998224725")).toBe(true);
    expect(isValidCpf("52998224724")).toBe(false);
    expect(isValidCpf("11111111111")).toBe(false);
  });

  it("validates numeric and alphanumeric CNPJ", () => {
    expect(isValidCnpj("11222333000181")).toBe(true);
    expect(isValidCnpj("11222333000180")).toBe(false);
    expect(isValidCnpj("12ABC34501DE35")).toBe(true);
    expect(isValidCnpj("00000000000000")).toBe(false);
  });
});

describe("checkPixValue", () => {
  it("normalizes a formatted CPF key", () => {
    const result = checkPixValue(pix({ keyType: "cpf", key: "529.982.247-25" }));
    expect(result).toEqual({ ok: true, value: pix({ keyType: "cpf", key: "52998224725", city: "" }) });
  });

  it("normalizes a phone key to +55 format", () => {
    const parsed = parsePixValue(pix({ keyType: "phone", key: "(21) 99999-8888", city: "Rio" }));
    expect(parsed).toEqual({ keyType: "phone", key: "+5521999998888", city: "Rio" });
  });

  it("lowercases email and random keys", () => {
    expect(parsePixValue(pix({ keyType: "email", key: " Ana@X.com " }))?.key).toBe("ana@x.com");
    expect(
      parsePixValue(pix({ keyType: "random", key: "123E4567-E89B-12D3-A456-426614174000" }))?.key,
    ).toBe("123e4567-e89b-12d3-a456-426614174000");
  });

  it("returns a readable message for invalid keys", () => {
    expect(checkPixValue(pix({ keyType: "cpf", key: "123" }))).toEqual({ ok: false, message: "CPF inválido" });
    expect(checkPixValue(pix({ keyType: "random", key: "abc" })).ok).toBe(false);
    expect(checkPixValue(pix({ keyType: "phone", key: "+1 415 555 2671" })).ok).toBe(false);
    expect(checkPixValue(pix({ keyType: "nope", key: "x" })).ok).toBe(false);
    expect(checkPixValue("not json").ok).toBe(false);
  });

  it("rejects control characters in the city", () => {
    expect(checkPixValue(pix({ keyType: "email", key: "a@b.com", city: "Rio\nX" })).ok).toBe(false);
  });

  it("drops unknown fields", () => {
    const parsed = parsePixValue(pix({ keyType: "email", key: "a@b.com", evil: "<script>" }));
    expect(parsed).toEqual({ keyType: "email", key: "a@b.com", city: "" });
  });
});

describe("checkBankValue", () => {
  const valid = {
    bank: " Nubank (260) ",
    agency: "0001",
    account: "1234567-8",
    accountType: "checking",
    holder: "Ana Silva",
  };

  it("accepts and normalizes valid bank data", () => {
    expect(parseBankValue(JSON.stringify({ ...valid, account: "1.234.567-x" }))).toEqual({
      bank: "Nubank (260)",
      agency: "0001",
      account: "1234567-X",
      accountType: "checking",
      holder: "Ana Silva",
    });
  });

  it("rejects bad agency, account and missing fields", () => {
    expect(checkBankValue(JSON.stringify({ ...valid, agency: "abc" }))).toEqual({
      ok: false,
      message: "Agência inválida",
    });
    expect(checkBankValue(JSON.stringify({ ...valid, account: "12-34-5" })).ok).toBe(false);
    expect(checkBankValue(JSON.stringify({ ...valid, holder: "" })).ok).toBe(false);
    expect(checkBankValue(JSON.stringify({ ...valid, accountType: "x" })).ok).toBe(false);
  });
});

describe("formatPixKey", () => {
  it("formats CPF, CNPJ and phone keys", () => {
    expect(formatPixKey({ keyType: "cpf", key: "52998224725" })).toBe("529.982.247-25");
    expect(formatPixKey({ keyType: "cnpj", key: "11222333000181" })).toBe("11.222.333/0001-81");
    expect(formatPixKey({ keyType: "phone", key: "+5521999998888" })).toBe("+55 (21) 99999-8888");
  });
});
