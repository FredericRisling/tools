import { z } from 'zod';

const positiveOrZero = z.number().min(0);
const percentage = z.number().min(0).max(100);

export const purchaseInputsSchema = z.object({
  purchasePrice: positiveOrZero.min(1, 'Kaufpreis muss positiv sein'),
  equity: positiveOrZero,
  valueGrowthPA: z.number().min(-10).max(20),
  acquisitionCosts: positiveOrZero,
});

export const rentalInputsSchema = z.object({
  monthlyRent: positiveOrZero,
  annualRentIncrease: z.number().min(-5).max(20),
});

export const costItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, 'Name erforderlich'),
  monthlyAmount: positiveOrZero,
  annualIncrease: z.number().min(-5).max(20),
});

export const operatingCostInputsSchema = z.object({
  hausgeld: positiveOrZero,
  hausgeldIncrease: z.number().min(-5).max(20),
  additionalCosts: z.array(costItemSchema),
});

export const loanBlockSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, 'Name erforderlich'),
  principal: positiveOrZero.min(1, 'Darlehensbetrag muss positiv sein'),
  interestRatePA: z.number().min(0).max(20),
  repaymentRatePA: z.number().min(0).max(50),
  termYears: z.number().int().min(1).max(50),
  annualSpecialRepayment: positiveOrZero,
  annualRepaymentIncrease: z.number().min(0).max(10),
});

export const inventoryItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  value: positiveOrZero.min(0.01),
  depreciationYears: z.number().int().min(1).max(50),
});

export const taxInputsSchema = z.object({
  enabled: z.boolean(),
  marginalTaxRate: percentage,
  buildingSharePercent: percentage,
  afaRatePA: z.number().min(0).max(10),
  inventoryItems: z.array(inventoryItemSchema),
});

export const calculationInputsSchema = z.object({
  purchase: purchaseInputsSchema,
  rental: rentalInputsSchema,
  operatingCosts: operatingCostInputsSchema,
  loans: z.array(loanBlockSchema).min(1, 'Mindestens ein Darlehen erforderlich'),
  tax: taxInputsSchema,
});

export const calculationSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  createdAt: z.string(),
  updatedAt: z.string(),
  toolType: z.literal('realEstateRental'),
  schemaVersion: z.number().int().min(1),
  inputs: calculationInputsSchema,
  notes: z.string(),
});

export const exportFileSchema = z.object({
  schemaVersion: z.number().int().min(1),
  toolType: z.literal('realEstateRental'),
  payload: calculationSchema,
});
