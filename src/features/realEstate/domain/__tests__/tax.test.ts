import { describe, it, expect } from 'vitest';
import { computeTaxBreakdown } from '../tax';
import { computeAllLoanAmortizations } from '../amortization';
import { computeMonthlyCashflow, aggregateYearlyCashflow } from '../cashflow';
import type { CalculationInputs } from '../types';

const inputs: CalculationInputs = {
  purchase: { purchasePrice: 300000, equity: 60000, valueGrowthPA: 2, acquisitionCosts: 30000 },
  rental: { monthlyRent: 900, annualRentIncrease: 2 },
  operatingCosts: { hausgeld: 250, hausgeldIncrease: 2, additionalCosts: [] },
  loans: [{
    id: 'l1', name: 'Bank', principal: 270000,
    interestRatePA: 3.5, repaymentRatePA: 2, termYears: 15,
    annualSpecialRepayment: 0, annualRepaymentIncrease: 0,
  }],
  tax: {
    enabled: true,
    marginalTaxRate: 42,
    buildingSharePercent: 80,
    afaRatePA: 2,
    inventoryItems: [
      { id: 'inv1', name: 'Küche', value: 10000, depreciationYears: 10 },
    ],
  },
};

describe('computeTaxBreakdown', () => {
  it('computes building depreciation correctly', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const monthly = computeMonthlyCashflow(inputs, amortizations, 120);
    const yearly = aggregateYearlyCashflow(monthly, inputs, amortizations);
    const tax = computeTaxBreakdown(inputs, yearly, amortizations);

    // (300000 + 30000) * 0.80 * 0.02 = 5280
    expect(tax[0].buildingDepreciation).toBe(5280);
  });

  it('computes inventory depreciation correctly', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const monthly = computeMonthlyCashflow(inputs, amortizations, 120);
    const yearly = aggregateYearlyCashflow(monthly, inputs, amortizations);
    const tax = computeTaxBreakdown(inputs, yearly, amortizations);

    // 10000 / 10 = 1000 per year
    expect(tax[0].inventoryDepreciation).toBe(1000);
  });

  it('stops inventory depreciation after period ends', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const monthly = computeMonthlyCashflow(inputs, amortizations, 132);
    const yearly = aggregateYearlyCashflow(monthly, inputs, amortizations);
    const tax = computeTaxBreakdown(inputs, yearly, amortizations);

    // Year 10 should still have inventory depreciation
    expect(tax[9].inventoryDepreciation).toBe(1000);
    // Year 11 should not
    if (tax.length > 10) {
      expect(tax[10].inventoryDepreciation).toBe(0);
    }
  });

  it('computes tax as 0 when taxable income is negative', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const monthly = computeMonthlyCashflow(inputs, amortizations, 120);
    const yearly = aggregateYearlyCashflow(monthly, inputs, amortizations);
    const tax = computeTaxBreakdown(inputs, yearly, amortizations);

    // With high depreciation and interest, early years likely have negative taxable income
    const negativeYears = tax.filter((t) => t.taxableIncome < 0);
    for (const yr of negativeYears) {
      expect(yr.taxAmount).toBe(0);
    }
  });

  it('taxableIncome = rent - costs - interest - depreciation', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const monthly = computeMonthlyCashflow(inputs, amortizations, 120);
    const yearly = aggregateYearlyCashflow(monthly, inputs, amortizations);
    const tax = computeTaxBreakdown(inputs, yearly, amortizations);

    const first = tax[0];
    const expected = first.rentalIncome - first.operatingCosts - first.interestPaid - first.totalDepreciation;
    expect(first.taxableIncome).toBeCloseTo(expected, 2);
  });
});
