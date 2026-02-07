import { generateId } from '@/lib/id';
import { nowISO } from '@/lib/dates';
import type { Calculation } from './types';

export function createDefaultCalculation(): Calculation {
  return {
    id: generateId(),
    name: 'Neue Berechnung',
    createdAt: nowISO(),
    updatedAt: nowISO(),
    toolType: 'realEstateRental',
    schemaVersion: 1,
    inputs: {
      purchase: {
        purchasePrice: 300000,
        equity: 60000,
        valueGrowthPA: 2.0,
        acquisitionCosts: 30000,
      },
      rental: {
        monthlyRent: 900,
        annualRentIncrease: 2.0,
      },
      operatingCosts: {
        hausgeld: 250,
        hausgeldIncrease: 2.0,
        additionalCosts: [],
      },
      loans: [
        {
          id: generateId(),
          name: 'Bankdarlehen',
          principal: 270000,
          interestRatePA: 3.5,
          repaymentRatePA: 2.0,
          termYears: 15,
          annualSpecialRepayment: 0,
          annualRepaymentIncrease: 0,
        },
      ],
      tax: {
        enabled: false,
        marginalTaxRate: 42,
        buildingSharePercent: 80,
        afaRatePA: 2.0,
        inventoryItems: [],
      },
    },
    notes: '',
  };
}
