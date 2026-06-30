export type TermLength = 'monthly' | 'annual' | 'two-year';

export type FeatureAvailability = 'included' | 'addon' | 'unavailable';

export type AddonPricingModel = 'fixed' | 'per-seat' | 'percent';

export interface FeatureDefinition {
  id: string;
  name: string;
  availability: Record<string, FeatureAvailability>;
  addonPricing?: Record<string, { model: AddonPricingModel; amount: number }>;
}

export interface TierDefinition {
  id: string;
  name: string;
  basePrice: number;
}

export interface ProductDefinition {
  id: string;
  name: string;
  tiers: TierDefinition[];
  features: FeatureDefinition[];
}

export interface QuoteSelection {
  quoteName: string;
  customerName: string;
  productId: string;
  tierId: string;
  seats: number;
  termLength: TermLength;
  selectedAddons: Array<{ featureId: string; seats?: number }>;
  discountPercent: number;
}

export const TERM_DISCOUNTS: Record<TermLength, number> = {
  monthly: 1,
  annual: 0.85,
  'two-year': 0.75,
};

export function calculateTermMultiplier(termLength: TermLength): number {
  return TERM_DISCOUNTS[termLength];
}

export function calculateBaseProductCost(basePrice: number, seats: number, termLength: TermLength): number {
  return basePrice * seats * calculateTermMultiplier(termLength);
}

export function calculateAddonCost(
  addon: { model: AddonPricingModel; amount: number },
  productPrice: number,
  seats: number,
  addonSeats?: number,
): number {
  switch (addon.model) {
    case 'fixed':
      return addon.amount;
    case 'per-seat':
      return addon.amount * (addonSeats ?? seats);
    case 'percent':
      return productPrice * (addon.amount / 100);
    default:
      return 0;
  }
}

export function calculateQuoteBreakdown(product: ProductDefinition, selection: QuoteSelection) {
  const tier = product.tiers.find((item) => item.id === selection.tierId);
  const seats = Math.max(1, selection.seats);
  const discountedBase = calculateBaseProductCost(tier?.basePrice ?? 0, seats, selection.termLength);

  const lines = [
    {
      label: `${product.name} - ${tier?.name ?? 'Tier'}`,
      amount: discountedBase,
      details: `${seats} seat${seats === 1 ? '' : 's'} × $${(tier?.basePrice ?? 0).toFixed(2)} base price × ${calculateTermMultiplier(selection.termLength) * 100}% term discount`,
    },
  ];

  let addOnTotal = 0;
  const addOnLines: Array<{ label: string; amount: number; details: string }> = [];

  for (const selected of selection.selectedAddons) {
    const feature = product.features.find((item) => item.id === selected.featureId);
    if (!feature) continue;
    const pricing = feature.addonPricing?.[selection.tierId];
    if (!pricing) continue;

    const addonSeats = selected.seats ?? seats;
    const amount = calculateAddonCost(pricing, discountedBase, seats, addonSeats);
    addOnTotal += amount;
    addOnLines.push({
      label: feature.name,
      amount,
      details: pricing.model === 'percent'
        ? `${pricing.amount}% of the product cost`
        : pricing.model === 'per-seat'
          ? `${addonSeats} seat${addonSeats === 1 ? '' : 's'} × $${pricing.amount.toFixed(2)} per seat`
          : `$${pricing.amount.toFixed(2)} fixed monthly fee`,
    });
  }

  const subtotal = discountedBase + addOnTotal;
  const discountAmount = subtotal * (selection.discountPercent / 100);
  const total = subtotal - discountAmount;

  return {
    product,
    tier,
    lines,
    addOnLines,
    subtotal,
    discountPercent: selection.discountPercent,
    discountAmount,
    total,
  };
}
