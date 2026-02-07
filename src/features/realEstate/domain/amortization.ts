import { roundCents } from '@/lib/money';
import type { LoanBlock, MonthlyLoanRow, LoanAmortizationResult } from './types';

export function computeLoanAmortization(
  loan: LoanBlock,
  maxMonths: number = 600,
): LoanAmortizationResult {
  const schedule: MonthlyLoanRow[] = [];
  let remainingDebt = loan.principal;
  let totalInterest = 0;
  let totalPrincipal = 0;

  const monthlyInterestRate = loan.interestRatePA / 100 / 12;
  let currentMonthlyRate = roundCents(
    (loan.principal * (loan.interestRatePA / 100 + loan.repaymentRatePA / 100)) / 12,
  );

  for (let month = 1; month <= maxMonths; month++) {
    if (remainingDebt <= 0) break;

    // Annual repayment increase at start of each new year
    if (month > 1 && (month - 1) % 12 === 0 && loan.annualRepaymentIncrease > 0) {
      currentMonthlyRate = roundCents(
        currentMonthlyRate * (1 + loan.annualRepaymentIncrease / 100),
      );
    }

    const interest = roundCents(remainingDebt * monthlyInterestRate);
    let principalPayment = roundCents(currentMonthlyRate - interest);

    if (principalPayment > remainingDebt) {
      principalPayment = remainingDebt;
    }
    if (principalPayment < 0) {
      principalPayment = 0;
    }

    remainingDebt = roundCents(remainingDebt - principalPayment);
    totalInterest += interest;
    totalPrincipal += principalPayment;

    // Special repayment at end of each year
    let specialRepayment = 0;
    if (loan.annualSpecialRepayment > 0 && month % 12 === 0) {
      specialRepayment = roundCents(Math.min(remainingDebt, loan.annualSpecialRepayment));
      remainingDebt = roundCents(remainingDebt - specialRepayment);
      totalPrincipal += specialRepayment;
    }

    schedule.push({
      month,
      interest,
      principal: principalPayment,
      specialRepayment,
      payment: roundCents(interest + principalPayment + specialRepayment),
      remainingDebt,
    });
  }

  return {
    loanId: loan.id,
    loanName: loan.name,
    schedule,
    totalInterest: roundCents(totalInterest),
    totalPrincipal: roundCents(totalPrincipal),
    monthsToRepay: schedule.length,
  };
}

export function computeAllLoanAmortizations(
  loans: LoanBlock[],
  maxMonths?: number,
): LoanAmortizationResult[] {
  return loans.map((loan) => computeLoanAmortization(loan, maxMonths));
}

export function getTotalRemainingDebt(
  amortizations: LoanAmortizationResult[],
  month: number,
): number {
  return roundCents(
    amortizations.reduce((sum, a) => {
      const row = a.schedule[month - 1];
      return sum + (row ? row.remainingDebt : 0);
    }, 0),
  );
}

export function getTotalDebtService(
  amortizations: LoanAmortizationResult[],
  month: number,
): number {
  return roundCents(
    amortizations.reduce((sum, a) => {
      const row = a.schedule[month - 1];
      return sum + (row ? row.payment : 0);
    }, 0),
  );
}

export function getMonthlyInterestPaid(
  amortizations: LoanAmortizationResult[],
  month: number,
): number {
  return roundCents(
    amortizations.reduce((sum, a) => {
      const row = a.schedule[month - 1];
      return sum + (row ? row.interest : 0);
    }, 0),
  );
}
