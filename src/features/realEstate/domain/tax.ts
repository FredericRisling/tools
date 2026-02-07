import { roundCents } from '@/lib/money';
import type {
  CalculationInputs,
  YearlyCashflowRow,
  LoanAmortizationResult,
  YearlyTaxRow,
} from './types';
import { getMonthlyInterestPaid } from './amortization';

export function computeTaxBreakdown(
  inputs: CalculationInputs,
  yearlyCashflow: YearlyCashflowRow[],
  amortizations: LoanAmortizationResult[],
): YearlyTaxRow[] {
  const { tax, purchase } = inputs;
  const totalBasis = purchase.purchasePrice + purchase.acquisitionCosts;
  const buildingBasis = totalBasis * (tax.buildingSharePercent / 100);
  const annualBuildingDepreciation = roundCents(buildingBasis * (tax.afaRatePA / 100));

  const inventoryDepreciations = tax.inventoryItems.map((item) => ({
    annual: roundCents(item.value / item.depreciationYears),
    years: item.depreciationYears,
  }));

  return yearlyCashflow.map((yearRow) => {
    const y = yearRow.year;

    const yearlyInterestPaid = roundCents(
      Array.from({ length: 12 }, (_, i) => {
        const month = (y - 1) * 12 + i + 1;
        return getMonthlyInterestPaid(amortizations, month);
      }).reduce((s, v) => s + v, 0),
    );

    const inventoryDepreciation = roundCents(
      inventoryDepreciations.reduce(
        (sum, dep) => sum + (y <= dep.years ? dep.annual : 0),
        0,
      ),
    );

    const totalDepreciation = roundCents(annualBuildingDepreciation + inventoryDepreciation);

    const taxableIncome = roundCents(
      yearRow.rent - yearRow.totalCosts - yearlyInterestPaid - totalDepreciation,
    );

    const taxAmount = roundCents(Math.max(0, taxableIncome * (tax.marginalTaxRate / 100)));
    const afterTaxCashflow = roundCents(yearRow.netCashflow - taxAmount);

    return {
      year: y,
      rentalIncome: yearRow.rent,
      operatingCosts: yearRow.totalCosts,
      interestPaid: yearlyInterestPaid,
      buildingDepreciation: annualBuildingDepreciation,
      inventoryDepreciation,
      totalDepreciation,
      taxableIncome,
      taxAmount,
      afterTaxCashflow,
    };
  });
}
