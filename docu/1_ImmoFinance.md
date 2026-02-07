# Berlin Rental Property Investment Calculator (MVP) — Requirements & Calculation Specification

## 1) Goal and Product Intent
This tool is designed for a **private real estate investor in Berlin** who wants to replace complex, error-prone spreadsheets with a clean, deterministic and reusable calculator. It should be in german language

The calculator must:
- run **fully in the browser** (static frontend only, GitHub Pages)
- support **multiple loan components**
- produce transparent, auditable results
- allow **creating, importing, editing, and exporting** calculations
- provide two key decision scenarios:
  1) **Sell after 10 years** (tax-free capital gain assumption)
  2) **Hold until all loans are repaid**

Tax modeling and depreciation must be **optional** and only applied if the user explicitly enables it.

---

## 2) Core User Flows

### 2.1 Create a New Calculation
The user can create a new real estate calculation and enters:
- purchase assumptions
- rent assumptions
- operating cost assumptions
- one or more loan blocks
- optional: tax assumptions (only if enabled)

### 2.2 Import an Existing Calculation
The user can upload a file exported earlier and the app restores:
- all inputs
- all loan blocks
- all cost items
- tax settings
- inventory items

After import:
- all fields remain editable
- recalculation happens instantly

### 2.3 Export a Calculation
The user can export the current state to a portable file format (JSON recommended for MVP).
The exported file must allow re-import without loss of information.

---

## 3) Input Parameters (MVP)

### 3.1 Purchase and Value Assumptions
Required:
- **Purchase price** (EUR)
- **Equity invested (initial)** (EUR)
- **Expected property value growth p.a.** (%)

Recommended (Berlin realism):
- **Acquisition costs** (EUR)
  - e.g. Grunderwerbsteuer, notary, broker
  - this is relevant for tax depreciation (AfA basis)

Optional:
- **Selling costs** (not required for MVP, but recommended later)

---

### 3.2 Rental Income Assumptions
Required:
- **Monthly rent** (EUR/month, net cold rent)

Optional:
- **Annual rent increase** (% p.a.)

---

### 3.3 Operating Costs (Berlin-Optimized)
Required:
- **Hausgeld** (EUR/month)
- **Hausgeld annual increase** (% p.a.)

Optional:
- Additional monthly cost items, each with:
  - name (e.g. WLAN, electricity, maintenance reserve)
  - monthly amount
  - annual increase (% p.a.)

> The tool treats these as investor-paid costs.  
> It does not attempt to split deductible vs non-deductible Hausgeld components in MVP.

---

### 3.4 Financing: Multiple Loan Blocks
The user can define multiple loan components (e.g. bank loan + KfW loan).

Each loan block must include:
- **Loan principal** (EUR)
- **Interest rate p.a.** (%)
- **Initial repayment rate p.a.** (%)
- **Loan term** (years)

Optional per loan block:
- **Annual repayment increase** (% p.a.)
- **Annual special repayment (Sondertilgung)** (EUR/year)

---

## 4) Core Calculation Engine (Monthly Simulation)

### 4.1 Timeline Resolution
The simulation must be performed **monthly**, because:
- interest accrues monthly
- repayments happen monthly
- cashflow is experienced monthly
- special repayments are typically yearly but applied at a specific month

The engine produces:
- a 10-year timeline (120 months)
- a full-term timeline (until all loans are repaid)

---

## 5) Loan Payment Model (German Standard)

### 5.1 Monthly Rate Derivation (Required)
The user does not enter a monthly rate directly.
Instead, the rate is derived from:
- loan principal
- nominal interest rate
- initial repayment rate

This is the standard German “interest + repayment = annual payment” approach.

Let:
- `P` = principal
- `i` = interest rate p.a.
- `t` = repayment rate p.a.

Annual payment:
- `P * (i + t)`

Monthly rate:
- `(P * (i + t)) / 12`

This creates a constant annuity-like payment where:
- interest portion decreases over time
- repayment portion increases over time

---

### 5.2 Monthly Amortization
For each month:
- **Monthly interest** = remaining debt * (i / 12)
- **Principal repayment** = monthly rate − monthly interest
- **New remaining debt** = remaining debt − principal repayment

Edge case:
- if the remaining debt becomes smaller than the scheduled principal repayment, the final payment is adjusted so the debt ends exactly at 0.

---

### 5.3 Annual Special Repayment (Sondertilgung)
If enabled, the loan applies an additional repayment once per year.

MVP simplification:
- apply special repayment at the end of each year (month 12, 24, 36, …)

The remaining debt is reduced by:
- min(remaining debt, annual special repayment amount)

---

### 5.4 Annual Repayment Increase (Optional)
If enabled, the monthly rate increases once per year:
- rate(year+1) = rate(year) * (1 + increaseRate)

This models scenarios where the investor increases payments over time.

---

## 6) Rent, Costs, and Growth Logic

### 6.1 Rent Growth
Rent is modeled as monthly rent with yearly step increases.

For month `m`:
- `yearIndex = floor(m / 12)`
- `rent(m) = rent0 * (1 + rentGrowth)^yearIndex`

---

### 6.2 Cost Growth
Each cost item follows the same growth pattern:

- `cost(m) = cost0 * (1 + costGrowth)^yearIndex`

This includes:
- Hausgeld
- additional cost items

---

### 6.3 Property Value Growth
Property value is computed yearly (or monthly-derived, but yearly is sufficient for scenarios):

After `y` years:
- `value(y) = purchasePrice * (1 + valueGrowth)^y`

---

## 7) Cashflow Calculation

### 7.1 Monthly Net Cashflow (Pre-Tax)
For each month:

**Income**
- rent

**Expenses**
- Hausgeld
- additional costs
- debt service (sum of all loan block payments)

Monthly net cashflow:
- `NetCashflow = Rent − Costs − DebtService`

The tool must provide:
- monthly cashflow
- yearly aggregated cashflow
- cumulative cashflow over time

---

## 8) Scenario Outputs

## 8.1 Scenario A — Sell After 10 Years
This scenario is central for German private investors because of the **10-year speculation period**.

### 8.1.1 Tax Assumption (MVP)
The tool assumes:
- sale after 10 years is **tax-free capital gain** for private individuals (simplified German rule)

This does not affect rental income taxes during the holding period.

---

### 8.1.2 Sale Price
Sale price after 10 years:
- `SalePrice = purchasePrice * (1 + valueGrowth)^10`

---

### 8.1.3 Remaining Debt After 10 Years
The tool must compute the remaining debt after month 120:
- sum of remaining debt across all loan blocks

---

### 8.1.4 Sale Proceeds
Sale proceeds:
- `SaleProceeds = SalePrice − RemainingDebtAfter10Y`

Optional future extension:
- selling costs (broker, notary)
- early repayment penalties (Vorfälligkeitsentschädigung)

---

### 8.1.5 Equity End Value (10y)
Total equity at the end of year 10:
- `EquityEnd = SaleProceeds + CumulativeCashflow(0..120)`

---

### 8.1.6 KPIs
Required:
- Equity multiple = EquityEnd / EquityInitial

Recommended:
- IRR (internal rate of return), based on monthly cashflows

---

## 8.2 Scenario B — Hold Until All Loans Are Repaid
This scenario models long-term wealth building.

### 8.2.1 Horizon
The simulation runs until:
- all loan blocks have remaining debt = 0

---

### 8.2.2 Final Wealth
At final month `M`:
- property value after `M/12` years
- cumulative cashflow over all months

Final wealth:
- `FinalWealth = PropertyValue(M) + CumulativeCashflow(0..M)`

---

### 8.2.3 KPIs
Required:
- total interest paid over lifetime
- total cashflow earned over lifetime
- final property value
- final wealth
- profit vs initial equity

---

## 9) Optional Tax Modeling (Only If Enabled)

### 9.1 Explicit User Control
Tax modeling must only be executed if the user enables:

- [ ] Enable tax calculation

If disabled:
- the tool shows only pre-tax cashflows and KPIs.

If enabled:
- the tool additionally calculates yearly taxable income and tax burden.

---

### 9.2 Required Tax Parameters
When tax mode is enabled, the user must provide:

- **Reference marginal tax rate** (%)
  - this is a simplified approximation of German taxation

Optional (future extension):
- solidarity surcharge
- church tax

---

## 10) Tax Calculation Model (Berlin Rental Context)

### 10.1 Taxable Income Per Year (Simplified)
For each year:

Taxable rental result:
- `TaxableIncome = RentalIncome − OperatingCosts − InterestPaid − Depreciation`

Key rules reflected:
- interest is deductible
- operating costs are deductible
- depreciation is deductible
- principal repayment is NOT deductible

---

### 10.2 Tax Paid
Simplified:
- `Tax = max(0, TaxableIncome * TaxRate)`

This avoids implementing the full progressive German income tax system.

> In reality, negative rental income can offset other income sources.
> MVP simplification: do not model refunds, but show negative taxable income as a “potential loss”.

---

### 10.3 After-Tax Cashflow
After-tax cashflow per year:
- `AfterTaxCashflow = PreTaxCashflow − Tax`

The tool should provide both:
- pre-tax cashflow timeline
- after-tax cashflow timeline (if enabled)

---

## 11) Depreciation (AfA) — Required for Tax Mode

Depreciation is one of the most important factors for rental profitability in Berlin.

### 11.1 Building vs Land
Only the building portion can be depreciated.
Land is not depreciable.

---

### 11.2 Required Inputs for AfA (if tax enabled)
- **Building share (%)**
  - e.g. 80% building, 20% land

- **AfA rate p.a. (%)**
  - typically 2% p.a. for older buildings
  - in some cases 3% p.a. (depending on construction year and legal regime)

---

### 11.3 Depreciation Base
The depreciation base includes:
- purchase price
- acquisition costs (notary, tax, broker)

MVP:
- `TotalBasis = PurchasePrice + AcquisitionCosts`
- `BuildingBasis = TotalBasis * BuildingShare`

Annual building depreciation:
- `AnnualBuildingDepreciation = BuildingBasis * AfARate`

---

## 12) Inventory Depreciation (Movable Assets)

Berlin rental properties frequently include:
- fitted kitchen
- furniture (furnished rental market)
- appliances

These are depreciable and can strongly improve after-tax cashflow.

### 12.1 Inventory Inputs (if tax enabled)
The user can add inventory items with:
- name
- value (EUR)
- depreciation period (years)

---

### 12.2 Straight-Line Depreciation
For each inventory item:
- `AnnualDepreciation = Value / DepreciationYears`

Total inventory depreciation:
- sum of all inventory depreciation amounts

---

### 12.3 Total Depreciation (Tax Mode)
Annual depreciation:
- `TotalDepreciation = BuildingDepreciation + InventoryDepreciation`

---

## 13) Tax Treatment in the 10-Year Sale Scenario

### 13.1 Rental Income Taxes Still Apply
Even if the sale is tax-free:
- yearly rental taxable income is still taxed (if tax mode enabled)

---

### 13.2 Capital Gains Tax
MVP assumption:
- capital gains after 10 years = 0 tax

This is a simplification and should be communicated clearly in the UI.

---

## 14) Required Result Views (UI-Level Requirements)

The calculator must present results in:
- **Cashflow (10 years)**: monthly + yearly view
- **Cashflow (full horizon)**: yearly view recommended
- **Loan summary**: remaining debt over time, interest and principal totals
- **Scenario comparison**:
  - sell after 10 years
  - hold until debt-free
- **Tax view** (only if enabled):
  - taxable income per year
  - depreciation breakdown
  - tax paid
  - after-tax cashflow

---

## 15) Assumptions and MVP Limitations (Explicit)

This MVP intentionally simplifies or excludes:
- progressive German tax brackets
- detailed Hausgeld split (deductible vs reserves)
- vacancy risk
- modernization capex and tax treatment
- refinancing after fixed interest period (Zinsbindung)
- early repayment penalties
- complex selling cost modeling

These are suitable future extensions once the core engine is stable.

---

## 16) Summary
This document specifies a Berlin-optimized rental investment calculator that:
- models German-style financing correctly using interest + repayment rate,
- supports multiple loan blocks and special repayments,
- generates monthly cashflow timelines and investment scenarios,
- optionally includes a simplified but realistic tax model,
- supports building AfA and inventory depreciation,
- remains fully frontend-only and suitable for GitHub Pages hosting.
