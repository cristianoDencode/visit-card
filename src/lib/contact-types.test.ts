import { describe, it, expect } from "vitest";
import {
  CONTACT_TYPES,
  buildContactHref,
  checkContactValue,
  getContactTypeInfo,
  isValidContactValue,
  normalizeContactValue,
} from "./contact-types";

describe("CONTACT_TYPES", () => {
  it("has the 14 types in the expected order", () => {
    expect(CONTACT_TYPES.length).toBe(14);
    expect(CONTACT_TYPES.map((info) => info.type)).toEqual([
      "phone",
      "whatsapp",
      "email",
      "website",
      "instagram",
      "linkedin",
      "facebook",
      "tiktok",
      "x",
      "youtube",
      "github",
      "telegram",
      "pix",
      "bank",
    ]);
  });

  it("exposes label, icon and placeholder for every type", () => {
    for (const info of CONTACT_TYPES) {
      expect(info.label.length).toBeGreaterThan(0);
      expect(info.icon.length).toBeGreaterThan(0);
      expect(info.placeholder.length).toBeGreaterThan(0);
    }
  });

  it("getContactTypeInfo returns the entry for a handle with its baseUrl", () => {
    expect(getContactTypeInfo("instagram").baseUrl).toBe("https://instagram.com/");
    expect(getContactTypeInfo("website").baseUrl).toBeUndefined();
  });
});

describe("normalizeContactValue", () => {
  it("removes the leading @ of a handle", () => {
    expect(normalizeContactValue("instagram", "@ana.silva")).toBe("ana.silva");
  });

  it("keeps a full url typed in a handle field", () => {
    expect(
      normalizeContactValue("linkedin", " https://www.linkedin.com/in/ana "),
    ).toBe("https://www.linkedin.com/in/ana");
  });

  it("adds https:// to a website without protocol", () => {
    expect(normalizeContactValue("website", "ana.dev")).toBe("https://ana.dev");
  });

  it("normalizes phone and whatsapp with the phone rules", () => {
    expect(normalizeContactValue("phone", "(21) 99999-8888")).toBe("5521999998888");
    expect(normalizeContactValue("whatsapp", "+1 415 555 2671")).toBe("14155552671");
  });

  it("trims and lowercases email", () => {
    expect(normalizeContactValue("email", "  Ana@Email.COM ")).toBe("ana@email.com");
  });
});

describe("isValidContactValue", () => {
  it("rejects email without tld and accepts a normal one", () => {
    expect(isValidContactValue("email", "x@y")).toBe(false);
    expect(isValidContactValue("email", "x@y.com")).toBe(true);
  });

  it("accepts a plain handle and a full url in a network field", () => {
    expect(isValidContactValue("github", "ana-silva")).toBe(true);
    expect(isValidContactValue("github", "https://github.com/ana")).toBe(true);
    expect(isValidContactValue("github", "ana silva")).toBe(false);
  });

  it("requires a http/https url for website", () => {
    expect(isValidContactValue("website", "https://ana.dev")).toBe(true);
    expect(isValidContactValue("website", "ftp://ana.dev")).toBe(false);
    expect(isValidContactValue("website", "ana silva")).toBe(false);
  });

  it("validates phone and whatsapp by digits", () => {
    expect(isValidContactValue("phone", "5521999998888")).toBe(true);
    expect(isValidContactValue("whatsapp", "123")).toBe(false);
  });
});

describe("buildContactHref", () => {
  it("builds the instagram profile url from a handle", () => {
    expect(buildContactHref("instagram", "ana.silva")).toBe(
      "https://instagram.com/ana.silva",
    );
  });

  it("prefixes tiktok with the @", () => {
    expect(buildContactHref("tiktok", "ana")).toBe("https://www.tiktok.com/@ana");
  });

  it("keeps a full url typed in a network field", () => {
    expect(buildContactHref("linkedin", "https://www.linkedin.com/in/ana")).toBe(
      "https://www.linkedin.com/in/ana",
    );
  });

  it("builds tel and wa.me links", () => {
    expect(buildContactHref("phone", "5521999998888")).toBe("tel:+5521999998888");
    expect(buildContactHref("whatsapp", "5521999998888")).toBe(
      "https://wa.me/5521999998888",
    );
  });

  it("builds mailto and keeps the website url", () => {
    expect(buildContactHref("email", "a@b.com")).toBe("mailto:a@b.com");
    expect(buildContactHref("website", "https://ana.dev")).toBe("https://ana.dev");
  });
});

describe("checkContactValue", () => {
  it("returns the normalized value for a valid contact", () => {
    expect(checkContactValue("instagram", "@ana")).toEqual({ ok: true, value: "ana" });
  });

  it("rejects values with line breaks (vCard injection)", () => {
    expect(checkContactValue("website", "https://a.com/\r\nEMAIL:x@y.com").ok).toBe(false);
    expect(isValidContactValue("github", "https://github.com/a\nX")).toBe(false);
  });

  it("validates pix and bank payloads", () => {
    expect(checkContactValue("pix", JSON.stringify({ keyType: "email", key: "a@b.com" })).ok).toBe(true);
    expect(checkContactValue("bank", "{}").ok).toBe(false);
    expect(buildContactHref("pix", "{}")).toBe("");
  });
});
