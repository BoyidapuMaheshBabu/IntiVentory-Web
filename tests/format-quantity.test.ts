import { describe, expect, it } from "vitest";
import { formatStock } from "../src/lib/formatQuantity";

describe("formatStock", () => {
  it.each([
    [500, "mass", "500 g"],
    [1000, "mass", "1 kg"],
    [1500, "mass", "1.5 kg"],
    [1250, "mass", "1.25 kg"],
    [500, "liquid", "500 ml"],
    [1000, "liquid", "1 L"],
    [3, "count", "3 Units"],
    [0, "mass", "0 g"],
    [0, "count", "0 Units"],
  ] as const)("formats %i %s as %s", (balance, dimension, expected) => {
    expect(formatStock(balance, dimension)).toBe(expected);
  });
});
