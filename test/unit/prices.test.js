import { describe, expect, it } from 'vitest';
import { groupPriceRows, isFoilRow, pickPriceRow } from '../../shared/prices.js';

describe('pickPriceRow', () => {
  it('prefers the plain printing even when foil is cheaper', () => {
    const row = pickPriceRow([
      { subTypeName: 'Foil', marketPrice: 0.4, lowPrice: 0.25 },
      { subTypeName: 'Normal', marketPrice: 1.5, lowPrice: 1 },
    ]);
    expect(row.subTypeName).toBe('Normal');
    expect(row.marketPrice).toBe(1.5);
  });

  it('takes the cheapest plain edition when a product has several', () => {
    const row = pickPriceRow([
      { subTypeName: '1st Edition Normal', marketPrice: 0.24, lowPrice: 0.02 },
      { subTypeName: 'Unlimited Edition Normal', marketPrice: 0.11, lowPrice: 0.05 },
    ]);
    expect(row.subTypeName).toBe('Unlimited Edition Normal');
  });

  it('falls back to foil when there is no plain printing at all', () => {
    const row = pickPriceRow([
      { subTypeName: '1st Edition Foil', marketPrice: 5.4, lowPrice: 3.99 },
      { subTypeName: 'Unlimited Edition Foil', marketPrice: null, lowPrice: 2.52 },
    ]);
    expect(row.subTypeName).toBe('Unlimited Edition Foil');
  });

  it('treats a missing subtype as plain', () => {
    const row = pickPriceRow([
      { subTypeName: 'Foil', marketPrice: 1 },
      { marketPrice: 9 },
    ]);
    expect(row.subTypeName).toBeUndefined();
  });

  it('returns null when the product has no price rows', () => {
    expect(pickPriceRow([])).toBeNull();
    expect(pickPriceRow(undefined)).toBeNull();
  });
});

describe('groupPriceRows', () => {
  it('keeps every row for a product instead of just the last', () => {
    const rows = groupPriceRows([
      { productId: 7, subTypeName: 'Normal', marketPrice: 1 },
      { productId: 7, subTypeName: 'Foil', marketPrice: 2 },
      { productId: 8, subTypeName: 'Normal', marketPrice: 3 },
    ]);
    expect(rows.get(7)).toHaveLength(2);
    expect(rows.get(8)).toHaveLength(1);
  });
});

describe('isFoilRow', () => {
  it('recognizes foil subtypes and plain ones', () => {
    expect(isFoilRow({ subTypeName: 'Foil' })).toBe(true);
    expect(isFoilRow({ subTypeName: '1st Edition Foil' })).toBe(true);
    expect(isFoilRow({ subTypeName: 'Unlimited Edition Normal' })).toBe(false);
    expect(isFoilRow({})).toBe(false);
  });
});
