// === Input Types ===

export interface PurchaseInputs {
  purchasePrice: number;
  equity: number;
  valueGrowthPA: number;
  acquisitionCosts: number;
}

export interface RentalInputs {
  monthlyRent: number;
  annualRentIncrease: number;
}

export interface CostItem {
  id: string;
  name: string;
  monthlyAmount: number;
  annualIncrease: number;
}

export interface OperatingCostInputs {
  hausgeld: number;
  hausgeldIncrease: number;
  additionalCosts: CostItem[];
}

export interface LoanBlock {
  id: string;
  name: string;
  principal: number;
  interestRatePA: number;
  repaymentRatePA: number;
  termYears: number;
  annualSpecialRepayment: number;
  annualRepaymentIncrease: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  value: number;
  depreciationYears: number;
}

export interface TaxInputs {
  enabled: boolean;
  marginalTaxRate: number;
  buildingSharePercent: number;
  afaRatePA: number;
  inventoryItems: InventoryItem[];
}

export interface CalculationInputs {
  purchase: PurchaseInputs;
  rental: RentalInputs;
  operatingCosts: OperatingCostInputs;
  loans: LoanBlock[];
  tax: TaxInputs;
}

// === Calculation Entity ===

export interface Calculation {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  toolType: 'realEstateRental';
  schemaVersion: number;
  inputs: CalculationInputs;
  notes: string;
}

// === Output Types ===

export interface MonthlyLoanRow {
  month: number;
  interest: number;
  principal: number;
  specialRepayment: number;
  payment: number;
  remainingDebt: number;
}

export interface LoanAmortizationResult {
  loanId: string;
  loanName: string;
  schedule: MonthlyLoanRow[];
  totalInterest: number;
  totalPrincipal: number;
  monthsToRepay: number;
}

export interface MonthlyCashflowRow {
  month: number;
  year: number;
  rent: number;
  hausgeld: number;
  additionalCosts: number;
  totalCosts: number;
  debtService: number;
  netCashflow: number;
  cumulativeCashflow: number;
}

export interface YearlyCashflowRow {
  year: number;
  rent: number;
  totalCosts: number;
  debtService: number;
  netCashflow: number;
  cumulativeCashflow: number;
  propertyValue: number;
  totalRemainingDebt: number;
}

export interface ScenarioSellResult {
  salePrice: number;
  remainingDebtAt10Y: number;
  saleProceeds: number;
  cumulativeCashflow10Y: number;
  equityEndValue: number;
  equityMultiple: number;
  irr: number | null;
}

export interface ScenarioHoldResult {
  monthsToDebtFree: number;
  finalPropertyValue: number;
  totalInterestPaid: number;
  totalCashflow: number;
  finalWealth: number;
  profitVsEquity: number;
}

export interface YearlyTaxRow {
  year: number;
  rentalIncome: number;
  operatingCosts: number;
  interestPaid: number;
  buildingDepreciation: number;
  inventoryDepreciation: number;
  totalDepreciation: number;
  taxableIncome: number;
  taxAmount: number;
  afterTaxCashflow: number;
}

export interface CalculationResults {
  loanAmortizations: LoanAmortizationResult[];
  monthlyCashflow: MonthlyCashflowRow[];
  yearlyCashflow: YearlyCashflowRow[];
  scenarioSell: ScenarioSellResult;
  scenarioHold: ScenarioHoldResult;
  taxBreakdown: YearlyTaxRow[] | null;
}
