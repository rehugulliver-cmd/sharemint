/** Formats a guide's price using its own currency, e.g. 49 + "USD" -> "$49.00". */
export function formatGuidePrice(price: number | null, currency: string): string {
  if (price === null) return "Not set";
  if (price === 0) return "Free";

  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
    }).format(price);
  } catch {
    return `${currency} ${price.toFixed(2)}`;
  }
}

export function formatGuideDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
