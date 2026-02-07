# Implementation Plan: Berlin Rental Property Investment Calculator (MVP)

## Context
Greenfield implementation of a static finance toolbox web app. The repo is empty (just `.git` + `docu/` specs). First feature: a Berlin-optimized rental property investment calculator with German-style annuity loans, multiple loan blocks, 10-year sell scenario, hold-until-debt-free scenario, and optional tax modeling. UI in German. Deployed on GitHub Pages.

---

## Phase 1: Project Scaffolding

### 1.1 Initialize Astro + React + Tailwind + TypeScript
- Create `package.json` with dependencies: astro, @astrojs/react, @astrojs/tailwind, react, react-dom, zod, typescript, vitest
- `astro.config.mjs`: `output: 'static'`, `site: 'https://FredericRisling.github.io'`, `base: '/tools'`, react + tailwind integrations
- `tsconfig.json`: strict mode, path aliases (`@/*`, `@components/*`, `@features/*`, `@lib/*`)
- `src/styles/global.css`: Tailwind directives + base styles
- `vitest.config.ts`: path aliases, node environment
- `.gitignore`: node_modules, dist, .astro, .DS_Store
- `.github/workflows/deploy.yml`: GitHub Actions for Pages deployment

### 1.2 Directory Structure
```
src/
  pages/
    index.astro              → /tools/
    real-estate/
      index.astro            → /tools/real-estate/
  components/
    layout/  (AppShell.astro, ToolNavigation.astro)
    ui/      (Button, Input, Select, Card, Table, Modal, Tabs .tsx)
  features/
    realEstate/
      domain/  (types, schema, calculator, amortization, cashflow, scenarios, tax, defaults)
      ui/      (RealEstateCalculator, tabs/, results/, LoanBlocksEditor, CostItemsEditor, ExportImportPanel)
      state/   (store, persistence)
  lib/       (id, money, format, dates)
  styles/    (global.css)
```

**Note**: Pages at `src/pages/real-estate/` (not `src/pages/tools/real-estate/`) to avoid URL duplication with base path `/tools/`.

### 1.3 Verify
- `npm run dev` starts
- `npm run build` produces `dist/`
- `npm run lint` (tsc --noEmit) passes

---

## Phase 2: Domain Layer (Pure Logic, No UI)

### 2.1 Utility Libraries
- **`src/lib/id.ts`**: `generateId()` using `crypto.randomUUID()`
- **`src/lib/money.ts`**: `roundCents(value)` → `Math.round(value * 100) / 100`
- **`src/lib/format.ts`**: `formatEUR()`, `formatPercent()`, `formatNumber()` using `Intl.NumberFormat('de-DE', ...)`
- **`src/lib/dates.ts`**: `nowISO()` → `new Date().toISOString()`

### 2.2 Types (`src/features/realEstate/domain/types.ts`)
All data types for inputs and outputs:
- **Inputs**: `PurchaseInputs`, `RentalInputs`, `CostItem`, `OperatingCostInputs`, `LoanBlock`, `TaxInputs`, `InventoryItem`, `CalculationInputs`
- **Entity**: `Calculation` (id, name, timestamps, toolType, schemaVersion, inputs, notes)
- **Outputs**: `MonthlyLoanRow`, `LoanAmortizationResult`, `MonthlyCashflowRow`, `YearlyCashflowRow`, `ScenarioSellResult`, `ScenarioHoldResult`, `YearlyTaxRow`, `CalculationResults`

### 2.3 Zod Schema (`src/features/realEstate/domain/schema.ts`)
Validation schemas mirroring types with constraints (positive numbers, percentage ranges). German error messages. `exportFileSchema` wraps `calculationSchema` with `schemaVersion` + `toolType` for file import.

### 2.4 Default Values (`src/features/realEstate/domain/defaults.ts`)
`createDefaultCalculation()` with Berlin-realistic defaults: 300k purchase price, 60k equity, 30k acquisition costs, 900 EUR rent, 250 EUR Hausgeld, one 270k bank loan at 3.5%/2.0%.

### 2.5 Amortization Engine (`src/features/realEstate/domain/amortization.ts`)
German-style annuity model:
- Monthly rate = `P * (i + t) / 12` (constant unless annual increase)
- Each month: interest = `remainingDebt * i/12`, principal = `monthlyRate - interest`
- Special repayments at month 12, 24, 36... : `min(remainingDebt, amount)`
- Annual repayment increase: `rate * (1 + increase%)` at year boundaries
- Safety limit: 600 months (50 years)
- Key exports: `computeLoanAmortization()`, `computeAllLoanAmortizations()`, `getTotalRemainingDebt()`, `getTotalDebtService()`, `getMonthlyInterestPaid()`

### 2.6 Cashflow Engine (`src/features/realEstate/domain/cashflow.ts`)
- `getRentForMonth(base, increase, month)`: `base * (1 + increase)^yearIndex`
- `getCostForMonth(base, increase, month)`: same pattern
- `getPropertyValue(price, growth, years)`: `price * (1 + growth)^years`
- `computeMonthlyCashflow()`: rent - costs - debtService per month, with cumulative
- `aggregateYearlyCashflow()`: yearly sums + property value + remaining debt

### 2.7 Scenarios (`src/features/realEstate/domain/scenarios.ts`)
- **Sell after 10y**: salePrice, remainingDebt@120mo, saleProceeds, equityEndValue, equityMultiple, IRR (Newton-Raphson on monthly cashflows)
- **Hold until debt-free**: run until all loans at 0, compute finalWealth = propertyValue + cumulativeCashflow

### 2.8 Tax (`src/features/realEstate/domain/tax.ts`)
Only computed when `tax.enabled`:
- Building depreciation = `(purchasePrice + acquisitionCosts) * buildingShare% * afaRate%`
- Inventory depreciation = `value / years` (straight-line, limited to depreciation period)
- Taxable income = rental income - operating costs - interest - depreciation
- Tax = `max(0, taxableIncome * marginalRate)`
- After-tax cashflow = pre-tax cashflow - tax

### 2.9 Calculator Orchestrator (`src/features/realEstate/domain/calculator.ts`)
Single entry point: `calculateRealEstateScenario(inputs) → CalculationResults`
Calls amortization → cashflow → scenarios → tax in sequence.

### 2.10 Unit Tests
- `amortization.test.ts`: verify month-by-month amortization, special repayments, edge cases
- `cashflow.test.ts`: rent/cost growth, monthly totals
- `scenarios.test.ts`: sell and hold scenario KPIs
- `tax.test.ts`: depreciation, taxable income, tax=0 for negative income
- `schema.test.ts`: valid/invalid input validation

---

## Phase 3: Shared UI Components

### 3.1 Layout
- **`AppShell.astro`**: HTML wrapper with `lang="de"`, header with nav, main content slot, footer with German disclaimer
- **`ToolNavigation.astro`**: Nav links (MVP: just real estate tool)

### 3.2 React UI Components (all in `src/components/ui/`)
- **`Button.tsx`**: variant (primary/secondary/danger/ghost), size (sm/md/lg)
- **`Input.tsx`**: label, value, onChange, type=number, suffix (EUR/%), error, tooltip
- **`Select.tsx`**: label, options, error
- **`Card.tsx`**: title, children, white rounded shadow container
- **`Table.tsx`**: generic typed columns + data, right-aligned numbers, striped rows
- **`Modal.tsx`**: overlay with backdrop close, title, children
- **`Tabs.tsx`**: horizontal tab bar with active indicator

---

## Phase 4: Feature UI

### 4.1 Pages
- **`src/pages/index.astro`**: Landing page with tool cards (German), links to `/tools/real-estate/`
- **`src/pages/real-estate/index.astro`**: Hosts `<RealEstateCalculator client:load />`

### 4.2 Input Tabs (in `src/features/realEstate/ui/tabs/`)
- **PurchaseTab**: Kaufpreis, Eigenkapital, Wertsteigerung p.a., Erwerbsnebenkosten
- **RentalTab**: Monatliche Kaltmiete, Jährliche Mietsteigerung
- **CostsTab**: Hausgeld + dynamic additional cost items (CostItemsEditor)
- **FinancingTab**: Multiple loan blocks (LoanBlocksEditor) — each with principal, interest, repayment rate, term, special repayment, annual increase. Shows computed monthly rate.
- **TaxTab**: Enable toggle + marginal tax rate, building share, AfA rate, inventory items

### 4.3 Results (in `src/features/realEstate/ui/results/`)
- **ScenarioComparison**: Side-by-side cards for Sell@10y vs Hold scenarios with all KPIs
- **CashflowTable**: Monthly (120 rows) and yearly views, toggle-able. Full horizon yearly.
- **LoanSummaryTable**: Per-loan yearly snapshots (remaining debt, cumulative interest/principal)
- **TaxView**: Yearly tax breakdown table (only if tax enabled)
- **ResultsPanel**: Container with tabs/sections for all result views

### 4.4 Export/Import (`ExportImportPanel.tsx`)
- Export: JSON Blob download with `schemaVersion`, `toolType`, `payload`
- Import: File picker, parse JSON, validate with Zod, load on success, show German errors on failure

### 4.5 Main Component (`RealEstateCalculator.tsx`)
- State: `useReducer` with typed actions for all input mutations
- Results: `useMemo(() => calculateRealEstateScenario(inputs), [inputs])`
- Layout: Header (name, export/import) → Tabs → Active tab content → ResultsPanel
- Auto-save: debounced 500ms to localStorage

---

## Phase 5: State & Persistence

### 5.1 Store (`src/features/realEstate/state/store.ts`)
- `CalculatorState`: calculation + activeTab + isDirty
- `CalculatorAction`: union type for all mutations
- `calculatorReducer`: immutable updates, sets updatedAt on every change

### 5.2 Persistence (`src/features/realEstate/state/persistence.ts`)
- `saveCalculation()`: localStorage with Zod-validated write
- `loadCalculation()`: read + validate, return null on failure
- Auto-save hook: `useEffect` with 500ms debounce

---

## Phase 6: Testing & Polish

- Run `npm run test` — all domain unit tests pass
- Run `npm run lint` — TypeScript compiles clean
- Run `npm run build` — static output generated
- Manual browser testing: create calculation, edit all fields, verify results update instantly
- Responsive: mobile (375px), tablet (768px), desktop (1280px)
- All text in German, negative values in red, tooltips on financial terms
- Export → re-import round-trip works without data loss

---

## Implementation Order (files)

1. **Scaffolding**: package.json, astro.config.mjs, tsconfig.json, tailwind config, global.css, vitest.config.ts, .gitignore, deploy workflow
2. **Libs**: id.ts, money.ts, dates.ts, format.ts
3. **Domain types**: types.ts, schema.ts, defaults.ts
4. **Engine**: amortization.ts, cashflow.ts, scenarios.ts, tax.ts, calculator.ts
5. **Tests**: all domain test files
6. **UI components**: AppShell, ToolNavigation, Button, Input, Select, Card, Table, Modal, Tabs
7. **State**: store.ts, persistence.ts
8. **Feature UI**: all tab components, result components, editors, ExportImportPanel
9. **Main**: RealEstateCalculator.tsx, pages (index.astro, real-estate/index.astro)
10. **Verify**: tests pass, build succeeds, manual browser check
