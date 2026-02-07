import { roundCents } from '@/lib/money';
import type {
  CalculationInputs,
  MonthlyCashflowRow,
  LoanAmortizationResult,
  ScenarioSellResult,
  ScenarioHoldResult,
} from './types';
import { getPropertyValue } from './cashflow';
import { getTotalRemainingDebt } from './amortization';

export function computeScenarioSell(
  inputs: CalculationInputs,
  amortizations: LoanAmortizationResult[],
  monthlyCashflow: MonthlyCashflowRow[],
): ScenarioSellResult {
  const salePrice = getPropertyValue(inputs.purchase.purchasePrice, inputs.purchase.valueGrowthPA, 10);
  const remainingDebtAt10Y = getTotalRemainingDebt(amortizations, 120);
  const saleProceeds = roundCents(salePrice - remainingDebtAt10Y);

  const cashflow10Y =
    monthlyCashflow.length >= 120
      ? monthlyCashflow[119].cumulativeCashflow
      : (monthlyCashflow[monthlyCashflow.length - 1]?.cumulativeCashflow ?? 0);

  const equityEndValue = roundCents(saleProceeds + cashflow10Y);
  const equityMultiple =
    inputs.purchase.equity > 0
      ? Math.round((equityEndValue / inputs.purchase.equity) * 100) / 100
      : 0;

  const irr = computeIRR(inputs, monthlyCashflow, saleProceeds);

  return {
    salePrice,
    remainingDebtAt10Y,
    saleProceeds,
    cumulativeCashflow10Y: cashflow10Y,
    equityEndValue,
    equityMultiple,
    irr,
  };
}

export function computeScenarioHold(
  inputs: CalculationInputs,
  amortizations: LoanAmortizationResult[],
  monthlyCashflow: MonthlyCashflowRow[],
): ScenarioHoldResult {
  const maxMonths = Math.max(...amortizations.map((a) => a.monthsToRepay));
  const years = Math.ceil(maxMonths / 12);

  const finalPropertyValue = getPropertyValue(
    inputs.purchase.purchasePrice,
    inputs.purchase.valueGrowthPA,
    years,
  );

  const totalInterestPaid = roundCents(
    amortizations.reduce((sum, a) => sum + a.totalInterest, 0),
  );

  const totalCashflow =
    monthlyCashflow.length > 0
      ? (monthlyCashflow[Math.min(maxMonths, monthlyCashflow.length) - 1]?.cumulativeCashflow ?? 0)
      : 0;

  const finalWealth = roundCents(finalPropertyValue + totalCashflow);
  const profitVsEquity =
    inputs.purchase.equity > 0
      ? roundCents(finalWealth - inputs.purchase.equity)
      : finalWealth;

  return {
    monthsToDebtFree: maxMonths,
    finalPropertyValue,
    totalInterestPaid,
    totalCashflow,
    finalWealth,
    profitVsEquity,
  };
}

function computeIRR(
  inputs: CalculationInputs,
  monthlyCashflow: MonthlyCashflowRow[],
  saleProceeds: number,
): number | null {
  const months = Math.min(120, monthlyCashflow.length);
  if (months === 0) return null;

  const cashflows: number[] = new Array(months + 1);

  // Month 0: initial equity outflow
  cashflows[0] = -(inputs.purchase.equity + inputs.purchase.acquisitionCosts);

  // Months 1..months-1: net cashflow
  for (let i = 1; i < months; i++) {
    cashflows[i] = monthlyCashflow[i - 1].netCashflow;
  }

  // Final month: net cashflow + sale proceeds
  cashflows[months] = (monthlyCashflow[months - 1]?.netCashflow ?? 0) + saleProceeds;

  // Newton-Raphson
  let rate = 0.005;
  const maxIterations = 100;
  const tolerance = 1e-8;

  for (let iter = 0; iter < maxIterations; iter++) {
    let npv = 0;
    let dnpv = 0;
    for (let t = 0; t <= months; t++) {
      const factor = Math.pow(1 + rate, t);
      npv += cashflows[t] / factor;
      dnpv -= (t * cashflows[t]) / (factor * (1 + rate));
    }

    if (Math.abs(npv) < tolerance) {
      const annualIRR = (Math.pow(1 + rate, 12) - 1) * 100;
      return Math.round(annualIRR * 100) / 100;
    }

    if (Math.abs(dnpv) < 1e-12) return null;

    rate = rate - npv / dnpv;
    if (rate <= -1) return null;
  }

  return null;
}
