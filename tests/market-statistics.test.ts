import { describe, expect, it } from 'vitest';

import {
  calculateMarketStatistics,
  exactComparableSales,
} from '@/src/engine/market-statistics';
import { DEMO_AS_OF, demoListings, demoSales } from '@/src/providers/demo/data';

const cgc10Listing = demoListings.find(
  (listing) => listing.id === 'listing-hf-1042',
)!;

describe('comparable-sale statistics', () => {
  it('matches only the exact card variant, grading company, and grade', () => {
    const sales = exactComparableSales(cgc10Listing, demoSales);
    expect(sales).toHaveLength(12);
    expect(
      sales.every(
        (sale) =>
          sale.tier.kind === 'GRADED' &&
          sale.tier.company === 'CGC' &&
          sale.tier.grade === 10,
      ),
    ).toBe(true);
  });

  it('calculates shipping-inclusive windows and excludes an extreme anomaly from the robust median', () => {
    const { market } = calculateMarketStatistics(
      cgc10Listing,
      demoSales,
      DEMO_AS_OF,
    );
    expect(market.count30).toBe(5);
    expect(market.count90).toBe(12);
    expect(market.latestSale?.id).toBe('sale-ember-cgc10-1');
    expect(market.median30?.amountCents).toBe(46800);
    expect(market.median90?.amountCents).toBe(46800);
    expect(market.anomalySaleIds).toEqual(['sale-ember-cgc10-12']);
    expect(market.high90?.amountCents).toBe(92000);
    expect(market.cleanedHigh90?.amountCents).toBe(49500);
  });

  it('ignores invalid and future duplicates before counting exact sales', () => {
    const valid = exactComparableSales(cgc10Listing, demoSales).slice(0, 3);
    const { market } = calculateMarketStatistics(
      cgc10Listing,
      [
        { ...valid[0], soldAt: 'invalid' },
        { ...valid[1], soldAt: '2099-01-01T00:00:00Z' },
        ...valid,
        valid[2],
      ],
      DEMO_AS_OF,
    );
    expect(market.count90).toBe(3);
    expect(market.median90).toBeDefined();
    expect(market.latestSale).toEqual(valid[0]);
  });

  it('keeps the valid sale regardless of duplicate order or calendar overflow', () => {
    const valid = exactComparableSales(cgc10Listing, demoSales).slice(0, 3);
    const invalid = [
      'not-a-date',
      '2026-06-31T12:00:00.000Z',
      '2025-02-29T08:00:00+02:00',
      '2024-02-30',
      '1900-02-29',
      '2026-08-29T08:00:01-04:00',
    ].map((soldAt) => ({ ...valid[0], soldAt }));
    const control = calculateMarketStatistics(cgc10Listing, valid, DEMO_AS_OF);
    expect(control.market.median30?.amountCents).toBe(47500);
    for (const sales of [
      [...invalid, ...valid],
      [...valid, ...invalid],
    ]) {
      expect(
        calculateMarketStatistics(cgc10Listing, sales, DEMO_AS_OF),
      ).toEqual(control);
    }
  });

  it('validates the written day before applying the offset', () => {
    const sale = exactComparableSales(cgc10Listing, demoSales)[0];
    for (const soldAt of [
      '2000-02-29',
      '2024-02-29T00:15:00+02:00',
      '2024-02-29T23:30:00.123-05:00',
      '2026-08-29T14:00:00+0200',
    ]) {
      const record = { ...sale, soldAt };
      expect(
        exactComparableSales(cgc10Listing, [record], Date.parse(DEMO_AS_OF)),
      ).toEqual([record]);
    }
    expect(() =>
      calculateMarketStatistics(cgc10Listing, [sale], '2026-06-31T00:00:00Z'),
    ).toThrow(/as-of timestamp/);
  });

  it('withholds rolling medians when the matching sample is too small', () => {
    const { market } = calculateMarketStatistics(
      cgc10Listing,
      demoSales.slice(0, 2),
      DEMO_AS_OF,
    );
    expect(market.latestSale).toBeDefined();
    expect(market.median30).toBeUndefined();
    expect(market.median90).toBeUndefined();
  });
});
