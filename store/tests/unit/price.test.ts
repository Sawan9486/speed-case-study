import { describe, expect, it } from 'vitest';
import { formatPrice } from '@/lib/price';

describe('formatPrice', () => {
  it('drops pence on whole-pound prices', () => {
    expect(formatPrice(69500)).toBe('£695');
    expect(formatPrice(129000)).toBe('£1,290');
    expect(formatPrice(1800)).toBe('£18');
  });

  it('keeps pence when they exist', () => {
    expect(formatPrice(3450)).toBe('£34.50');
    expect(formatPrice(595)).toBe('£5.95');
  });

  it('always shows pence for subtotals', () => {
    // DEMO_DATA.md section 6, basket scenarios 1 and 2.
    expect(formatPrice(69500 + 2 * 3800, 'always')).toBe('£771.00');
    expect(formatPrice(3 * 3450, 'always')).toBe('£103.50');
  });

  it('rejects fractional or negative pence', () => {
    expect(() => formatPrice(10.5)).toThrow(RangeError);
    expect(() => formatPrice(-1)).toThrow(RangeError);
  });
});
