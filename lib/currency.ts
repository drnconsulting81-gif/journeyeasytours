import type { CurrencyCode } from "./types";

export const CURRENCIES: Record<
  CurrencyCode,
  { symbol: string; name: string; rateFromINR: number; locale: string }
> = {
  INR: { symbol: "₹", name: "Indian Rupee", rateFromINR: 1, locale: "en-IN" },
  USD: { symbol: "$", name: "US Dollar", rateFromINR: 0.0119, locale: "en-US" },
  EUR: { symbol: "€", name: "Euro", rateFromINR: 0.011, locale: "en-IE" },
  GBP: { symbol: "£", name: "British Pound", rateFromINR: 0.0094, locale: "en-GB" },
  AED: { symbol: "AED ", name: "UAE Dirham", rateFromINR: 0.0437, locale: "en-AE" },
  SGD: { symbol: "S$", name: "Singapore Dollar", rateFromINR: 0.0159, locale: "en-SG" },
};

export function formatMoney(amountINR: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency] || CURRENCIES.INR;
  const converted = Math.round(amountINR * cfg.rateFromINR);
  return `${cfg.symbol}${converted.toLocaleString(cfg.locale)}`;
}

export function formatDuration(totalMins: number): string {
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${h}h ${m.toString().padStart(2, "0")}m`;
}
