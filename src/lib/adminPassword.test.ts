import { describe, expect, it } from "vitest";
import { hasPassword } from "../../supabase/functions/administrator-users/passwordPolicy";

describe("admin password input", () => {
  it("allows simple passwords without uppercase, numbers or symbols", () => {
    expect(hasPassword("simplepassword")).toBe(true);
  });
  it("leaves minimum length enforcement to the account service", () => {
    expect(hasPassword("abc")).toBe(true);
  });
  it("rejects missing or non-string passwords", () => {
    expect(hasPassword("")).toBe(false);
    expect(hasPassword(undefined)).toBe(false);
    expect(hasPassword(123456)).toBe(false);
  });
});