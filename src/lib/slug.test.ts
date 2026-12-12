import { describe, it, expect } from "vitest";
import { SLUG_REGEX, slugify, isValidSlug } from "./slug";

describe("slugify", () => {
  it("acento e espaços -> kebab-case", () => {
    expect(slugify("João da Silva")).toBe("joao-da-silva");
  });

  it("collapses spaces and strips punctuation", () => {
    expect(slugify("  Ana   Maria!! ")).toBe("ana-maria");
  });

  it("falls back to card when result is shorter than 3 chars", () => {
    expect(slugify("Zé")).toBe("card");
  });

  it("caps the length at 40 chars", () => {
    expect(slugify("a".repeat(60)).length).toBeLessThanOrEqual(40);
  });
});

describe("isValidSlug", () => {
  it("accepts a normal kebab slug", () => {
    expect(isValidSlug("ana-maria")).toBe(true);
  });

  it("rejects leading dash", () => {
    expect(isValidSlug("-ana")).toBe(false);
  });

  it("rejects shorter than 3 chars", () => {
    expect(isValidSlug("ab")).toBe(false);
  });

  it("rejects uppercase", () => {
    expect(isValidSlug("Ana")).toBe(false);
  });

  it("keeps SLUG_REGEX in sync with slugify output", () => {
    expect(SLUG_REGEX.test(slugify("Zé"))).toBe(true);
    expect(SLUG_REGEX.test(slugify("a".repeat(60)))).toBe(true);
  });
});
