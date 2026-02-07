import { roundCents } from '@/lib/money';
import type {
  CalculationInputs,
  MonthlyCashflowRow,
  YearlyCashflowRow,
  LoanAmortizationResult,
} from './types';
import { getTotalDebtService, getTotalRemainingDebt } from './amortization';

export function getRentForMonth(
  baseRent: number,
  annualIncrease: number,
  month: number,
): number {
  const yearIndex = Math.floor((month - 1) / 12);
  return roundCents(baseRent * Math.pow(1 + annualIncrease / 100, yearIndex));
}

export function getCostForMonth(
  baseCost: number,
  annualIncrease: number,
  month: number,
): number {
  const yearIndex = Math.floor((month - 1) / 12);
  return roundCents(baseCost * Math.pow(1 + annualIncrease / 100, yearIndex));
}

export function getPropertyValue(
  purchasePrice: number,
  valueGrowthPA: number,
  years: number,
): number {
  return roundCents(purchasePrice * Math.pow(1 + valueGrowthPA / 100, years));
}

export function computeMonthlyCashflow(
  inputs: CalculationInputs,
  amortizations: LoanAmortizationResult[],
  totalMonths: number,
): MonthlyCashflowRow[] {
  const rows: MonthlyCashflowRow[] = [];
  let cumulativeCashflow = 0;

  for (let m = 1; m <= totalMonths; m++) {
    const year = Math.floor((m - 1) / 12) + 1;
    const rent = getRentForMonth(inputs.rental.monthlyRent, inputs.rental.annualRentIncrease, m);
    const hausgeld = getCostForMonth(
      inputs.operatingCosts.hausgeld,
      inputs.operatingCosts.hausgeldIncrease,
      m,
    );
    const additionalCosts = roundCents(
      inputs.operatingCosts.additionalCosts.reduce(
        (sum, c) => sum + getCostForMonth(c.monthlyAmount, c.annualIncrease, m),
        0,
      ),
    );
    const totalCosts = roundCents(hausgeld + additionalCosts);
    const debtService = getTotalDebtService(amortizations, m);
    const netCashflow = roundCents(rent - totalCosts - debtService);
    cumulativeCashflow = roundCents(cumulativeCashflow + netCashflow);

    rows.push({
      month: m,
      year,
      rent,
      hausgeld,
      additionalCosts,
      totalCosts,
      debtService,
      netCashflow,
      cumulativeCashflow,
    });
  }

  return rows;
}

export function aggregateYearlyCashflow(
  monthly: MonthlyCashflowRow[],
  inputs: CalculationInputs,
  amortizations: LoanAmortizationResult[],
): YearlyCashflowRow[] {
  const years = Math.ceil(monthly.length / 12);
  const yearly: YearlyCashflowRow[] = [];

  for (let y = 1; y <= years; y++) {
    const monthRows = monthly.filter((r) => r.year === y);
    const lastMonth = monthRows[monthRows.length - 1];

    yearly.push({
      year: y,
      rent: roundCents(monthRows.reduce((s, r) => s + r.rent, 0)),
      totalCosts: roundCents(monthRows.reduce((s, r) => s + r.totalCosts, 0)),
      debtService: roundCents(monthRows.reduce((s, r) => s + r.debtService, 0)),
      netCashflow: roundCents(monthRows.reduce((s, r) => s + r.netCashflow, 0)),
      cumulativeCashflow: lastMonth?.cumulativeCashflow ?? 0,
      propertyValue: getPropertyValue(inputs.purchase.purchasePrice, inputs.purchase.valueGrowthPA, y),
      totalRemainingDebt: getTotalRemainingDebt(amortizations, y * 12),
    });
  }

  return yearly;
}
