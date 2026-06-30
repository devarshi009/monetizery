import { describe, expect, it } from 'vitest';
import {
  calculateAddonCost,
  calculateBaseProductCost,
  calculateQuoteBreakdown,
  type ProductDefinition,
  type QuoteSelection,
} from './pricing';

describe('pricing calculations', () => {
  it('applies annual discount to base pricing', () => {
    expect(calculateBaseProductCost(100, 10, 'annual')).toBe(850);
  });

  it('applies two-year discount to base pricing', () => {
    expect(calculateBaseProductCost(100, 10, 'two-year')).toBe(750);
  });

  it('computes fixed add-on cost', () => {
    expect(calculateAddonCost({ model: 'fixed', amount: 200 }, 1000, 10)).toBe(200);
  });

  it('computes per-seat add-on cost', () => {
    expect(calculateAddonCost({ model: 'per-seat', amount: 50 }, 1000, 10, 4)).toBe(200);
  });

  it('computes percentage add-on cost', () => {
    expect(calculateAddonCost({ model: 'percent', amount: 10 }, 1000, 10)).toBe(100);
  });

  it('returns monthly base pricing with no discount', () => {
    expect(calculateBaseProductCost(100, 5, 'monthly')).toBe(500);
  });

  it('uses quote seats for per-seat add-ons when addon seats are omitted', () => {
    expect(calculateAddonCost({ model: 'per-seat', amount: 50 }, 1000, 6)).toBe(300);
  });

  it('calculates a quote breakdown without add-ons or discount', () => {
    const product: ProductDefinition = {
      id: 'product-1',
      name: 'Starter Suite',
      tiers: [{ id: 'starter', name: 'Starter', basePrice: 80 }],
      features: [],
    };

    const selection: QuoteSelection = {
      quoteName: 'Starter quote',
      customerName: 'Example LLC',
      productId: 'product-1',
      tierId: 'starter',
      seats: 3,
      termLength: 'monthly',
      selectedAddons: [],
      discountPercent: 0,
    };

    const breakdown = calculateQuoteBreakdown(product, selection);
    expect(breakdown.lines[0].amount).toBe(240);
    expect(breakdown.addOnLines).toHaveLength(0);
    expect(breakdown.subtotal).toBe(240);
    expect(breakdown.discountAmount).toBe(0);
    expect(breakdown.total).toBe(240);
  });

  it('creates a full breakdown with discounts', () => {
    const product: ProductDefinition = {
      id: 'product-1',
      name: 'Acme CRM',
      tiers: [{ id: 'growth', name: 'Growth', basePrice: 100 }],
      features: [
        {
          id: 'sso',
          name: 'Single Sign-On',
          availability: { growth: 'addon' },
          addonPricing: { growth: { model: 'per-seat', amount: 50 } },
        },
      ],
    };

    const selection: QuoteSelection = {
      quoteName: 'Test quote',
      customerName: 'Acme Corp',
      productId: 'product-1',
      tierId: 'growth',
      seats: 10,
      termLength: 'annual',
      selectedAddons: [{ featureId: 'sso', seats: 4 }],
      discountPercent: 10,
    };

    const breakdown = calculateQuoteBreakdown(product, selection);
    expect(breakdown.lines[0].amount).toBe(850);
    expect(breakdown.addOnLines[0].amount).toBe(200);
    expect(breakdown.subtotal).toBe(1050);
    expect(breakdown.discountAmount).toBe(105);
    expect(breakdown.total).toBe(945);
  });
});
