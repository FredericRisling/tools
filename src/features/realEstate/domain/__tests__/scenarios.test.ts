import { describe, it, expect } from 'vitest';
import { computeScenarioSell, computeScenarioHold } from '../scenarios';
import { computeAllLoanAmortizations } from '../amortization';
import { computeMonthlyCashflow } from '../cashflow';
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
  tax: { enabled: false, marginalTaxRate: 42, buildingSharePercent: 80, afaRatePA: 2, inventoryItems: [] },
};

describe('computeScenarioSell', () => {
  it('computes sale price after 10 years', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const cashflow = computeMonthlyCashflow(inputs, amortizations, 120);
    const result = computeScenarioSell(inputs, amortizations, cashflow);

    // 300000 * 1.02^10 ≈ 365698.33 (after roundCents)
    expect(result.salePrice).toBeCloseTo(365698.33, 0);
  });

  it('computes remaining debt at month 120', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const cashflow = computeMonthlyCashflow(inputs, amortizations, 120);
    const result = computeScenarioSell(inputs, amortizations, cashflow);

    expect(result.remainingDebtAt10Y).toBeGreaterThan(0);
    expect(result.remainingDebtAt10Y).toBeLessThan(270000);
  });

  it('saleProceeds = salePrice - remainingDebt', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const cashflow = computeMonthlyCashflow(inputs, amortizations, 120);
    const result = computeScenarioSell(inputs, amortizations, cashflow);

    expect(result.saleProceeds).toBeCloseTo(result.salePrice - result.remainingDebtAt10Y, 2);
  });

  it('computes equity multiple', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const cashflow = computeMonthlyCashflow(inputs, amortizations, 120);
    const result = computeScenarioSell(inputs, amortizations, cashflow);

    expect(result.equityMultiple).toBeGreaterThan(0);
  });

  it('computes IRR (should be a reasonable percentage)', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const cashflow = computeMonthlyCashflow(inputs, amortizations, 120);
    const result = computeScenarioSell(inputs, amortizations, cashflow);

    expect(result.irr).not.toBeNull();
    if (result.irr !== null) {
      expect(result.irr).toBeGreaterThan(-50);
      expect(result.irr).toBeLessThan(100);
    }
  });
});

describe('computeScenarioHold', () => {
  it('runs until all loans are repaid', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const maxMonths = Math.max(...amortizations.map((a) => a.monthsToRepay));
    const cashflow = computeMonthlyCashflow(inputs, amortizations, maxMonths);
    const result = computeScenarioHold(inputs, amortizations, cashflow);

    expect(result.monthsToDebtFree).toBe(maxMonths);
    expect(result.monthsToDebtFree).toBeGreaterThan(120);
  });

  it('computes final property value', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const maxMonths = Math.max(...amortizations.map((a) => a.monthsToRepay));
    const cashflow = computeMonthlyCashflow(inputs, amortizations, maxMonths);
    const result = computeScenarioHold(inputs, amortizations, cashflow);

    expect(result.finalPropertyValue).toBeGreaterThan(300000);
  });

  it('tracks total interest paid', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const maxMonths = Math.max(...amortizations.map((a) => a.monthsToRepay));
    const cashflow = computeMonthlyCashflow(inputs, amortizations, maxMonths);
    const result = computeScenarioHold(inputs, amortizations, cashflow);

    expect(result.totalInterestPaid).toBeGreaterThan(0);
  });
});
