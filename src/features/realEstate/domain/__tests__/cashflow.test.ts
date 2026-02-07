import { describe, it, expect } from 'vitest';
import { getRentForMonth, getCostForMonth, getPropertyValue, computeMonthlyCashflow } from '../cashflow';
import { computeAllLoanAmortizations } from '../amortization';
import type { CalculationInputs } from '../types';

describe('getRentForMonth', () => {
  it('returns base rent for month 1', () => {
    expect(getRentForMonth(1000, 2, 1)).toBe(1000);
  });

  it('returns base rent for month 12 (still year 0)', () => {
    expect(getRentForMonth(1000, 2, 12)).toBe(1000);
  });

  it('applies increase at month 13 (year 1)', () => {
    expect(getRentForMonth(1000, 2, 13)).toBe(1020);
  });

  it('compounds over multiple years', () => {
    // Year 2 (month 25): 1000 * 1.02^2 = 1040.40
    expect(getRentForMonth(1000, 2, 25)).toBeCloseTo(1040.40, 2);
  });
});

describe('getCostForMonth', () => {
  it('follows same growth pattern as rent', () => {
    expect(getCostForMonth(250, 3, 1)).toBe(250);
    expect(getCostForMonth(250, 3, 13)).toBe(257.5);
  });
});

describe('getPropertyValue', () => {
  it('computes compound growth', () => {
    // 300000 * 1.02^10 = 365698.33 (after roundCents)
    expect(getPropertyValue(300000, 2, 10)).toBeCloseTo(365698.33, 0);
  });

  it('returns purchase price at year 0', () => {
    expect(getPropertyValue(300000, 2, 0)).toBe(300000);
  });
});

describe('computeMonthlyCashflow', () => {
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

  it('produces 120 rows for 10 years', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const cashflow = computeMonthlyCashflow(inputs, amortizations, 120);
    expect(cashflow).toHaveLength(120);
  });

  it('first month has correct structure', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const cashflow = computeMonthlyCashflow(inputs, amortizations, 120);
    const first = cashflow[0];

    expect(first.month).toBe(1);
    expect(first.year).toBe(1);
    expect(first.rent).toBe(900);
    expect(first.hausgeld).toBe(250);
    expect(first.additionalCosts).toBe(0);
    expect(first.totalCosts).toBe(250);
    // debtService = 270000 * (0.035 + 0.02) / 12 = 1237.50
    expect(first.debtService).toBe(1237.5);
    // netCashflow = 900 - 250 - 1237.50 = -587.50
    expect(first.netCashflow).toBe(-587.5);
    expect(first.cumulativeCashflow).toBe(-587.5);
  });

  it('cumulative cashflow accumulates correctly', () => {
    const amortizations = computeAllLoanAmortizations(inputs.loans);
    const cashflow = computeMonthlyCashflow(inputs, amortizations, 3);

    expect(cashflow[1].cumulativeCashflow).toBeCloseTo(
      cashflow[0].netCashflow + cashflow[1].netCashflow,
      2,
    );
    expect(cashflow[2].cumulativeCashflow).toBeCloseTo(
      cashflow[0].netCashflow + cashflow[1].netCashflow + cashflow[2].netCashflow,
      2,
    );
  });
});
