export type PasswordStrength = {
  score: number;
  label: "Weak" | "Fair" | "Good" | "Strong";
  className: "weak" | "fair" | "good" | "strong";
  widthPercent: number;
};

export function getPasswordStrength(value: string): PasswordStrength | null {
  if (!value) return null;

  const variety = [
    /[a-z]/.test(value),
    /[A-Z]/.test(value),
    /[0-9]/.test(value),
    /[^A-Za-z0-9]/.test(value),
  ].filter(Boolean).length;

  const score = Math.min(
    4,
    (value.length >= 8 ? 1 : 0) +
      (value.length >= 12 ? 1 : 0) +
      (variety >= 2 ? 1 : 0) +
      (variety >= 3 ? 1 : 0),
  );

  if (score >= 4) {
    return { score, label: "Strong", className: "strong", widthPercent: 100 };
  }
  if (score === 3) {
    return { score, label: "Good", className: "good", widthPercent: 75 };
  }
  if (score === 2) {
    return { score, label: "Fair", className: "fair", widthPercent: 50 };
  }
  return { score, label: "Weak", className: "weak", widthPercent: 25 };
}
