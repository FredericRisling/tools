import { describe, it, expect } from 'vitest';
import { computeLoanAmortization, getTotalRemainingDebt, getTotalDebtService } from '../amortization';
import type { LoanBlock } from '../types';

function makeLoan(overrides: Partial<LoanBlock> = {}): LoanBlock {
  return {
    id: 'test-loan',
    name: 'Test',
    principal: 100000,
    interestRatePA: 3.0,
    repaymentRatePA: 2.0,
    termYears: 15,
    annualSpecialRepayment: 0,
    annualRepaymentIncrease: 0,
    ...overrides,
  };
}

describe('computeLoanAmortization', () => {
  it('computes first month correctly', () => {
    const loan = makeLoan();
    const result = computeLoanAmortization(loan);
    const first = result.schedule[0];

    // monthlyRate = 100000 * (0.03 + 0.02) / 12 = 416.67
    expect(first.month).toBe(1);
    // interest = 100000 * 0.03 / 12 = 250
    expect(first.interest).toBe(250);
    // principal = 416.67 - 250 = 166.67
    expect(first.principal).toBe(166.67);
    expect(first.specialRepayment).toBe(0);
    expect(first.payment).toBe(416.67);
    expect(first.remainingDebt).toBe(99833.33);
  });

  it('reduces remaining debt to zero', () => {
    const loan = makeLoan();
    const result = computeLoanAmortization(loan);
    const lastRow = result.schedule[result.schedule.length - 1];

    expect(lastRow.remainingDebt).toBe(0);
    expect(result.monthsToRepay).toBeGreaterThan(0);
    expect(result.monthsToRepay).toBeLessThan(600);
  });

  it('total principal equals original loan amount', () => {
    const loan = makeLoan();
    const result = computeLoanAmortization(loan);

    expect(result.totalPrincipal).toBeCloseTo(100000, 0);
  });

  it('applies special repayments at year end', () => {
    const loan = makeLoan({ annualSpecialRepayment: 5000 });
    const result = computeLoanAmortization(loan);

    // Month 12 should have a special repayment
    const month12 = result.schedule[11];
    expect(month12.specialRepayment).toBe(5000);

    // Should repay faster than without special repayment
    const resultNoSpecial = computeLoanAmortization(makeLoan());
    expect(result.monthsToRepay).toBeLessThan(resultNoSpecial.monthsToRepay);
  });

  it('applies annual repayment increase', () => {
    const loan = makeLoan({ annualRepaymentIncrease: 5 });
    const result = computeLoanAmortization(loan);

    // Should repay faster
    const resultNoIncrease = computeLoanAmortization(makeLoan());
    expect(result.monthsToRepay).toBeLessThan(resultNoIncrease.monthsToRepay);
  });

  it('handles loan that repays quickly', () => {
    const loan = makeLoan({ principal: 1000, repaymentRatePA: 50 });
    const result = computeLoanAmortization(loan);

    expect(result.monthsToRepay).toBeLessThanOrEqual(24);
    expect(result.schedule[result.schedule.length - 1].remainingDebt).toBe(0);
  });
});

describe('getTotalRemainingDebt', () => {
  it('returns sum of remaining debts across loans', () => {
    const loan1 = makeLoan({ id: 'l1', principal: 100000 });
    const loan2 = makeLoan({ id: 'l2', principal: 50000 });
    const results = [computeLoanAmortization(loan1), computeLoanAmortization(loan2)];

    const debt = getTotalRemainingDebt(results, 1);
    // loan1 remaining after month 1: 99833.33, loan2: 49916.67
    expect(debt).toBeCloseTo(99833.33 + 49916.67, 0);
  });
});

describe('getTotalDebtService', () => {
  it('returns sum of payments across loans', () => {
    const loan1 = makeLoan({ id: 'l1', principal: 100000 });
    const loan2 = makeLoan({ id: 'l2', principal: 50000 });
    const results = [computeLoanAmortization(loan1), computeLoanAmortization(loan2)];

    const service = getTotalDebtService(results, 1);
    // loan1: 416.67, loan2: 208.33
    expect(service).toBeCloseTo(625, 0);
  });
});
