import { describe, it, expect } from "vitest";
import {
  contactSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  reorderSchema,
  shareLinkSchema,
  visibilitySchema,
} from "./validation";

describe("registerSchema", () => {
  it("trims and lowercases the email and display name", () => {
    const parsed = registerSchema.safeParse({
      email: " ANA@X.COM ",
      password: "12345678",
      displayName: " Ana ",
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.email).toBe("ana@x.com");
    expect(parsed.data?.displayName).toBe("Ana");
  });

  it("rejects a password shorter than 8 characters", () => {
    const parsed = registerSchema.safeParse({
      email: "ana@x.com",
      password: "123",
      displayName: "Ana",
    });
    if (parsed.success) throw new Error("expected validation failure");
    expect(parsed.error.issues[0]?.path).toEqual(["password"]);
  });

  it("rejects an invalid email", () => {
    const parsed = registerSchema.safeParse({
      email: "nada",
      password: "12345678",
      displayName: "Ana",
    });
    if (parsed.success) throw new Error("expected validation failure");
    expect(parsed.error.issues[0]?.path).toEqual(["email"]);
  });
});

describe("loginSchema", () => {
  it("accepts an email and any non-empty password", () => {
    const parsed = loginSchema.safeParse({ email: "ANA@X.COM", password: "x" });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.email).toBe("ana@x.com");
    expect(parsed.data?.password).toBe("x");
  });

  it("rejects an empty password", () => {
    const parsed = loginSchema.safeParse({ email: "ana@x.com", password: "" });
    if (parsed.success) throw new Error("expected validation failure");
    expect(parsed.error.issues[0]?.path).toEqual(["password"]);
  });
});

describe("profileSchema", () => {
  it("lowercases a valid slug and defaults the headline", () => {
    const parsed = profileSchema.safeParse({
      displayName: "Ana Maria",
      slug: "Ana-Maria",
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.slug).toBe("ana-maria");
    expect(parsed.data?.headline).toBe("");
  });

  it("rejects a slug shorter than 3 characters", () => {
    const parsed = profileSchema.safeParse({
      displayName: "Ana Maria",
      slug: "a",
    });
    if (parsed.success) throw new Error("expected validation failure");
    expect(parsed.error.issues[0]?.path).toEqual(["slug"]);
  });
});

describe("contactSchema", () => {
  it("normalizes a phone value and defaults the label", () => {
    const parsed = contactSchema.safeParse({
      type: "phone",
      value: "(21) 99999-8888",
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data).toEqual({
      type: "phone",
      label: "",
      value: "5521999998888",
    });
  });

  it("normalizes an email value to lowercase", () => {
    const parsed = contactSchema.safeParse({
      type: "email",
      label: " Work ",
      value: " ANA@X.COM ",
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data).toEqual({
      type: "email",
      label: "Work",
      value: "ana@x.com",
    });
  });

  it("rejects an invalid email value at path value", () => {
    const parsed = contactSchema.safeParse({ type: "email", value: "nada" });
    if (parsed.success) throw new Error("expected validation failure");
    expect(parsed.error.issues[0]?.path).toEqual(["value"]);
  });

  it("rejects a type outside CONTACT_TYPE_IDS", () => {
    const parsed = contactSchema.safeParse({ type: "fax", value: "1" });
    expect(parsed.success).toBe(false);
  });
});

describe("reorderSchema", () => {
  it("rejects an empty list of ids", () => {
    expect(reorderSchema.safeParse({ ids: [] }).success).toBe(false);
  });

  it("accepts a non-empty list of ids", () => {
    const parsed = reorderSchema.safeParse({ ids: ["c1", "c2"] });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.ids).toEqual(["c1", "c2"]);
  });
});

describe("shareLinkSchema", () => {
  it("accepts a known duration and defaults the label", () => {
    const parsed = shareLinkSchema.safeParse({ duration: "24h" });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.label).toBe("");
  });

  it("rejects unknown durations, control chars and long labels", () => {
    expect(shareLinkSchema.safeParse({ duration: "2h" }).success).toBe(false);
    expect(shareLinkSchema.safeParse({ duration: "1h", label: "a\nb" }).success).toBe(false);
    expect(shareLinkSchema.safeParse({ duration: "1h", label: "a".repeat(41) }).success).toBe(false);
  });
});

describe("visibilitySchema", () => {
  it("accepts public/private only", () => {
    expect(visibilitySchema.safeParse({ visibility: "private" }).success).toBe(true);
    expect(visibilitySchema.safeParse({ visibility: "secret" }).success).toBe(false);
  });
});
