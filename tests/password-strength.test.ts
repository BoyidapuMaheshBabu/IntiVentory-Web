import { describe, expect, it } from "vitest";
import { getPasswordStrength } from "../src/lib/passwordStrength";

describe("getPasswordStrength", () => {
  it("returns null for an empty password", () => {
    expect(getPasswordStrength("")).toBeNull();
  });

  it.each([
    ["abc", "Weak", 25],
    ["abcdefgh", "Weak", 25],
    ["abcdefgh1", "Fair", 50],
    ["Abcdefgh1", "Good", 75],
    ["Abcdefgh123!", "Strong", 100],
  ])("maps %s to %s at %s percent fill", (password, label, widthPercent) => {
    const strength = getPasswordStrength(password);

    expect(strength).not.toBeNull();
    expect(strength?.label).toBe(label);
    expect(strength?.widthPercent).toBe(widthPercent);
  });
});
