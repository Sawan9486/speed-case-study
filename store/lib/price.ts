const whole = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const withPence = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats a price held as integer pence.
 * "auto" (product prices, DESIGN.md B.4): no decimals unless pence exist, so £695 and £34.50.
 * "always" (basket subtotals): always two decimals, so £771.00.
 */
export function formatPrice(pence: number, pennies: 'auto' | 'always' = 'auto'): string {
  if (!Number.isInteger(pence) || pence < 0) {
    throw new RangeError(`Price must be a non-negative whole number of pence, got ${pence}`);
  }
  const pounds = pence / 100;
  if (pennies === 'always' || pence % 100 !== 0) return withPence.format(pounds);
  return whole.format(pounds);
}
