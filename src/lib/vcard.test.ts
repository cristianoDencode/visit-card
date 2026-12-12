import { describe, expect, it } from "vitest";
import { buildVCard, escapeVCardText } from "./vcard";

describe("escapeVCardText", () => {
  it("escapes backslash, comma, semicolon and newlines", () => {
    expect(escapeVCardText("a,b;c")).toBe("a\\,b\\;c");
    expect(escapeVCardText("a\\b")).toBe("a\\\\b");
    expect(escapeVCardText("a\nb\r\nc")).toBe("a\\nb\\nc");
  });
});

describe("buildVCard", () => {
  const base = {
    displayName: "Ana Silva",
    headline: "Dev",
    items: [
      { type: "phone" as const, label: "Phone", value: "5521999998888" },
      { type: "whatsapp" as const, label: "WhatsApp", value: "5521999998888" },
      { type: "email" as const, label: "Email", value: "ana@silva.dev" },
      { type: "instagram" as const, label: "Instagram", value: "ana" },
    ],
    cardUrl: "https://site.dev/c/ana-silva",
  };

  it("wraps the card with BEGIN/END and CRLF line endings", () => {
    const vcf = buildVCard(base);
    expect(vcf.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\n")).toBe(true);
    expect(vcf.endsWith("END:VCARD\r\n")).toBe(true);
  });

  it("writes N and FN with the display name", () => {
    const vcf = buildVCard(base);
    expect(vcf).toContain("FN:Ana Silva\r\n");
    expect(vcf).toContain("N:;Ana Silva;;;\r\n");
  });

  it("emits TEL only once when phone and whatsapp share the number", () => {
    const vcf = buildVCard(base);
    const telLines = vcf.split("\r\n").filter((line) => line.startsWith("TEL"));
    expect(telLines).toEqual(["TEL;TYPE=CELL:+5521999998888"]);
  });

  it("writes EMAIL and URL lines for the other types", () => {
    const vcf = buildVCard(base);
    expect(vcf).toContain("EMAIL;TYPE=INTERNET:ana@silva.dev\r\n");
    expect(vcf).toContain("URL:https://instagram.com/ana\r\n");
  });

  it("writes TITLE only when headline is present", () => {
    expect(buildVCard(base)).toContain("TITLE:Dev\r\n");
    const withoutHeadline = buildVCard({ ...base, headline: undefined });
    expect(withoutHeadline).not.toContain("TITLE:");
    expect(buildVCard({ ...base, headline: "" })).not.toContain("TITLE:");
  });

  it("writes NOTE only when cardUrl is present", () => {
    expect(buildVCard(base)).toContain("NOTE:Cartão digital: https://site.dev/c/ana-silva\r\n");
    expect(buildVCard({ ...base, cardUrl: undefined })).not.toContain("NOTE:");
  });

  it("escapes the display name in N and FN", () => {
    const vcf = buildVCard({ displayName: "Ana, Silva; Jr", items: [] });
    expect(vcf).toContain("FN:Ana\\, Silva\\; Jr\r\n");
    expect(vcf).toContain("N:;Ana\\, Silva\\; Jr;;;\r\n");
  });
});

describe("buildVCard payment items", () => {
  it("does not export pix or bank items", () => {
    const vcf = buildVCard({
      displayName: "Ana",
      items: [
        { type: "pix", label: "", value: JSON.stringify({ keyType: "email", key: "a@b.com", city: "" }) },
        { type: "bank", label: "", value: "{}" },
      ],
    });
    expect(vcf).not.toContain("URL:");
    expect(vcf).not.toContain("a@b.com");
  });
});
