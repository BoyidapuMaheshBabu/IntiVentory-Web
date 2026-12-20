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

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

/**
 * Formats integer paise as INR. Whole rupees show without decimals
 * (₹500); amounts with paise always show two (₹123.45).
 */
export function formatINR(paise: number): string {
  const formatter = paise % 100 === 0 ? wholeRupeeFormatter : paiseFormatter;
  return formatter.format(paise / 100);
}

/**
 * Formats an ISO timestamp for display in India Standard Time
 * (Asia/Kolkata), matching the month boundary used by Home spending.
 */
export function formatDateTime(isoTimestamp: string): string {
  return dateTimeFormatter.format(new Date(isoTimestamp));
}
