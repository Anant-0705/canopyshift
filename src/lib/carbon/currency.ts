import { USD_TO_INR_RATE } from "./constants";

export type CurrencyCode = "USD" | "INR";

export function convertMonthlySavings(usdAmount: number, currency: CurrencyCode): number {
  if (currency === "INR") {
    return Math.round(usdAmount * USD_TO_INR_RATE);
  }
  return Math.round(usdAmount);
}

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const formatted = Math.round(amount).toLocaleString("en-US");
  return currency === "INR" ? `₹${formatted}` : `$${formatted}`;
}
