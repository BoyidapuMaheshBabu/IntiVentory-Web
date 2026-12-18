const wholeRupeeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const paiseFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats integer paise as INR. Whole rupees show without decimals
 * (₹500); amounts with paise always show two (₹123.45).
 */
export function formatINR(paise: number): string {
  const formatter = paise % 100 === 0 ? wholeRupeeFormatter : paiseFormatter;
  return formatter.format(paise / 100);
}
