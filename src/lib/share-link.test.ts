import { describe, expect, it } from "vitest";
import {
  SHARE_TOKEN_REGEX,
  NEVER_EXPIRES_AT,
  computeExpiresAt,
  describeExpiry,
  formatExpiresAt,
  generateShareToken,
  isShareLinkActive,
  withToken,
} from "./share-link";

describe("share-link", () => {
  it("generateShareToken returns distinct 22-char base64url tokens", () => {
    const a = generateShareToken();
    const b = generateShareToken();
    expect(a).toMatch(SHARE_TOKEN_REGEX);
    expect(b).toMatch(SHARE_TOKEN_REGEX);
    expect(a).not.toBe(b);
  });

  it("computeExpiresAt adds the duration", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    expect(computeExpiresAt("1h", now)).toBe("2026-01-01T01:00:00.000Z");
    expect(computeExpiresAt("30d", now)).toBe("2026-01-31T00:00:00.000Z");
    expect(computeExpiresAt("never", now)).toBe(NEVER_EXPIRES_AT);
    expect(isShareLinkActive(NEVER_EXPIRES_AT, now)).toBe(true);
  });

  it("describeExpiry shows 'Sem prazo' or the date", () => {
    expect(describeExpiry(NEVER_EXPIRES_AT)).toBe("Sem prazo");
    expect(describeExpiry("2026-12-12T17:30:00.000Z")).toContain("Válido até 12/12/2026");
  });

  it("isShareLinkActive compares with now", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    expect(isShareLinkActive("2026-01-01T00:00:01.000Z", now)).toBe(true);
    expect(isShareLinkActive("2025-12-31T23:59:59.000Z", now)).toBe(false);
  });

  it("formatExpiresAt uses pt-BR and São Paulo time", () => {
    const text = formatExpiresAt("2026-12-12T17:30:00.000Z");
    expect(text).toContain("12/12/2026");
    expect(text).toContain("14:30");
  });

  it("withToken appends t with the right separator", () => {
    expect(withToken("/a", null)).toBe("/a");
    expect(withToken("/a", "x")).toBe("/a?t=x");
    expect(withToken("/a?item=1", "x")).toBe("/a?item=1&t=x");
  });
});
