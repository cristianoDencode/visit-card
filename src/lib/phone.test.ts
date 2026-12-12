import { describe, it, expect } from "vitest";
import { formatPhone, isValidPhone, normalizePhone } from "./phone";

describe("normalizePhone", () => {
  it("adds 55 when input has no plus and 11 local digits", () => {
    expect(normalizePhone("(21) 99999-8888")).toBe("5521999998888");
  });

  it("keeps the given DDI when input starts with plus", () => {
    expect(normalizePhone("+55 21 99999-8888")).toBe("5521999998888");
  });

  it("keeps a foreign DDI when input starts with plus", () => {
    expect(normalizePhone("+1 415 555 2671")).toBe("14155552671");
  });

  it("adds 55 when input has no plus and 10 local digits", () => {
    expect(normalizePhone("21 3333-4444")).toBe("552133334444");
  });

  it("does not add 55 to 9 digits", () => {
    expect(normalizePhone("123456789")).toBe("123456789");
  });
});

describe("isValidPhone", () => {
  it("rejects shorter than 10 digits", () => {
    expect(isValidPhone("123")).toBe(false);
  });

  it("accepts 13 digits", () => {
    expect(isValidPhone("5521999998888")).toBe(true);
  });

  it("rejects longer than 15 digits", () => {
    expect(isValidPhone("5".repeat(16))).toBe(false);
  });

  it("rejects non digits", () => {
    expect(isValidPhone("552199999888a")).toBe(false);
  });
});

describe("formatPhone", () => {
  it("formats BR with 13 digits", () => {
    expect(formatPhone("5521999998888")).toBe("+55 (21) 99999-8888");
  });

  it("formats BR with 12 digits", () => {
    expect(formatPhone("552133334444")).toBe("+55 (21) 3333-4444");
  });

  it("falls back to +digits for anything else", () => {
    expect(formatPhone("14155552671")).toBe("+14155552671");
  });
});
