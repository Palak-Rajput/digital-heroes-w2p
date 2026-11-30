import { ProductDivisionId, PriceCalculation } from '@/types';
import { PRODUCT_DIVISIONS } from './products';

// Base rates per mm² or base per unit in GBP / standard currency
const BASE_RATES: Record<ProductDivisionId, { baseSetupCost: number; ratePerSqMm: number; minUnitCost: number }> = {
  'labels-stickers': {
    baseSetupCost: 8.0,
    ratePerSqMm: 0.000045, // approx £0.25 for a 75x75mm sticker
    minUnitCost: 0.15,
  },
  'race-numbers': {
    baseSetupCost: 15.0,
    ratePerSqMm: 0.000028, // approx £0.87 for A5 Tyvek
    minUnitCost: 0.45,
  },
  'mtb-boards': {
    baseSetupCost: 18.0,
    ratePerSqMm: 0.000075, // approx £1.90 for 180x140mm rigid polyplate
    minUnitCost: 1.20,
  },
  'stamps': {
    baseSetupCost: 6.0,
    ratePerSqMm: 0.00042, // stamps include mechanical self-inking body
    minUnitCost: 14.50,
  },
  'trophies': {
    baseSetupCost: 12.0,
    ratePerSqMm: 0.00048, // thick acrylic crystal / hardwood blank + diamond laser
    minUnitCost: 22.00,
  },
  'laser-cut': {
    baseSetupCost: 14.0,
    ratePerSqMm: 0.000085, // sheet stock + cutting path minutes
    minUnitCost: 3.50,
  },
};

export function calculateLivePrice(
  divisionId: ProductDivisionId,
  widthMm: number,
  heightMm: number,
  quantity: number,
  materialId?: string,
  finishOption?: string
): PriceCalculation {
  const division = PRODUCT_DIVISIONS[divisionId];
  const rateConfig = BASE_RATES[divisionId] || BASE_RATES['labels-stickers'];

  const selectedMaterial = division.allowedMaterials.find(m => m.id === materialId) || division.allowedMaterials[0];
  const materialMultiplier = selectedMaterial?.rateMultiplier || 1.0;

  // Calculate raw unit cost based on area
  const areaSqMm = Math.max(widthMm, 1) * Math.max(heightMm, 1);
  const rawAreaCost = areaSqMm * rateConfig.ratePerSqMm * materialMultiplier;
  
  // Base unit cost before setup amortization
  const rawUnitBase = Math.max(rateConfig.minUnitCost * materialMultiplier, rawAreaCost);
  
  // Amortized setup cost per unit (decreases with higher volume)
  const setupSharePerUnit = rateConfig.baseSetupCost / Math.max(quantity, 1);
  const unitBasePrice = Number((rawUnitBase + setupSharePerUnit).toFixed(2));

  // Determine volume discount tier
  let discountPercentage = 0;
  for (const tier of division.volumeDiscounts) {
    if (quantity >= tier.minQuantity) {
      if (tier.discountPercentage > discountPercentage) {
        discountPercentage = tier.discountPercentage;
      }
    }
  }

  // Calculate discounted unit price
  const discountMultiplier = (100 - discountPercentage) / 100;
  const unitDiscountedPrice = Number((unitBasePrice * discountMultiplier).toFixed(2));

  // Subtotal, VAT (20%), and Total
  const subtotal = Number((unitDiscountedPrice * quantity).toFixed(2));
  const taxVatRate = 0.20; // 20% standard VAT
  const taxVatAmount = Number((subtotal * taxVatRate).toFixed(2));
  const totalWithTax = Number((subtotal + taxVatAmount).toFixed(2));

  // Build Xero-ready line item data structure
  const xeroLineItem = {
    itemCode: `${divisionId.toUpperCase()}-${selectedMaterial.id.substring(0, 8).toUpperCase()}`,
    description: `${division.name} - ${widthMm}x${heightMm}mm (${selectedMaterial.name})${finishOption ? ' [' + finishOption + ']' : ''}`,
    quantity: quantity,
    unitAmount: unitDiscountedPrice,
    accountCode: division.xeroAccountCode,
    taxType: 'OUTPUT2', // Standard 20% VAT in Xero
    discountRate: discountPercentage,
  };

  return {
    widthMm,
    heightMm,
    quantity,
    materialId: selectedMaterial.id,
    finishOption,
    unitBasePrice,
    unitDiscountedPrice,
    discountPercentage,
    subtotal,
    taxVatRate,
    taxVatAmount,
    totalWithTax,
    xeroLineItem,
  };
}
