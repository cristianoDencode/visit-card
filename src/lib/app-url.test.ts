import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAppUrl, getCardUrl } from "./app-url";

describe("app-url", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "");
    vi.stubEnv("VERCEL_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("getCardUrl uses NEXT_PUBLIC_APP_URL and trims trailing slash", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://x.com/");
    expect(getCardUrl("ana")).toBe("https://x.com/c/ana");
  });

  it("getAppUrl falls back to localhost when no env vars set", () => {
    expect(getAppUrl()).toBe("http://localhost:3000");
  });
});
