export const CURRENCY_SYMBOL = "৳";

export function formatCurrency(amount: number): string {
  return `${CURRENCY_SYMBOL} ${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("en-US");
}
