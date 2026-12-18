type UnitScale = {
  largeUnit: string;
  factor: number;
};

const BASE_UNITS: Record<string, string> = {
  mass: "g",
  liquid: "ml",
  count: "Units",
};

const LARGE_UNITS: Record<string, UnitScale> = {
  mass: { largeUnit: "kg", factor: 1000 },
  liquid: { largeUnit: "L", factor: 1000 },
};

/**
 * Formats an integer base-unit balance for display.
 *
 * V3 rule: show kg at 1000 g or more and L at 1000 ml or more, otherwise
 * the base unit. Converted values keep at most three decimals with trailing
 * zeros removed. No rounding is applied because balances are integers.
 */
export function formatStock(balance: number, dimension: string): string {
  const baseUnit = BASE_UNITS[dimension];
  const large = LARGE_UNITS[dimension];

  if (!baseUnit) {
    return `${balance} ${dimension}`;
  }

  if (large && Math.abs(balance) >= large.factor) {
    return `${formatScaled(balance, large.factor)} ${large.largeUnit}`;
  }

  return `${balance} ${baseUnit}`;
}

function formatScaled(value: number, factor: number): string {
  const sign = value < 0 ? "-" : "";
  const absolute = Math.abs(value);
  const whole = Math.floor(absolute / factor);
  const remainder = absolute % factor;

  if (remainder === 0) {
    return `${sign}${whole}`;
  }

  const fraction = String(remainder).padStart(3, "0").replace(/0+$/, "");

  return `${sign}${whole}.${fraction}`;
}
