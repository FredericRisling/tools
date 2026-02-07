import type { CalculationInputs, CalculationResults } from './types';
import { computeAllLoanAmortizations } from './amortization';
import { computeMonthlyCashflow, aggregateYearlyCashflow } from './cashflow';
import { computeScenarioSell, computeScenarioHold } from './scenarios';
import { computeTaxBreakdown } from './tax';

export function calculateRealEstateScenario(inputs: CalculationInputs): CalculationResults {
  const loanAmortizations = computeAllLoanAmortizations(inputs.loans);

  const maxLoanMonths = Math.max(...loanAmortizations.map((a) => a.monthsToRepay));
  const totalMonths = Math.max(120, maxLoanMonths);

  const monthlyCashflow = computeMonthlyCashflow(inputs, loanAmortizations, totalMonths);
  const yearlyCashflow = aggregateYearlyCashflow(monthlyCashflow, inputs, loanAmortizations);

  const scenarioSell = computeScenarioSell(inputs, loanAmortizations, monthlyCashflow);
  const scenarioHold = computeScenarioHold(inputs, loanAmortizations, monthlyCashflow);

  const taxBreakdown = inputs.tax.enabled
    ? computeTaxBreakdown(inputs, yearlyCashflow, loanAmortizations)
    : null;

  return {
    loanAmortizations,
    monthlyCashflow,
    yearlyCashflow,
    scenarioSell,
    scenarioHold,
    taxBreakdown,
  };
}
