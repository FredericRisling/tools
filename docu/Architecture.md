# Finance Toolbox – Frontend Architecture (Astro + TypeScript)

## 1) Architecture Goals
The application must be:
- Fully static and deployable on GitHub Pages
- Modular: each calculator is a standalone feature module
- Maintainable: strict typing, clear separation of concerns
- Fast: calculations should be instant even for long timelines
- Safe: user data stays local, no external APIs required

## 2) Technology Stack
### Core
- Astro (static site generation + islands architecture)
- TypeScript (strict mode)
- React (only for interactive calculator UI islands)

Astro is ideal because:
- It produces static output for GitHub Pages
- It allows partial hydration (only calculator pages become interactive)
- It keeps the app lightweight and fast

### UI
- Tailwind CSS (optional but recommended)
- Component-driven design (forms, tables, charts, cards)

### Optional Libraries
- Zod for runtime validation of imported JSON
- SheetJS (xlsx) for Excel import/export (optional for later)
- Charting (e.g. lightweight chart lib) for cashflow graphs

## 3) Project Structure
Recommended folder structure:

src/
  pages/
    index.astro
    tools/
      real-estate/
        index.astro
  components/
    layout/
      AppShell.astro
      ToolNavigation.astro
    ui/
      Button.tsx
      Input.tsx
      Select.tsx
      Table.tsx
      Card.tsx
      Modal.tsx
  features/
    realEstate/
      ui/
        RealEstateCalculator.tsx
        LoanBlocksEditor.tsx
        CostItemsEditor.tsx
        ResultsPanel.tsx
        ExportImportPanel.tsx
      domain/
        types.ts
        schema.ts
        calculator.ts
        amortization.ts
        cashflow.ts
        scenarios.ts
      state/
        store.ts
        persistence.ts
  lib/
    money.ts
    dates.ts
    format.ts
    id.ts
  styles/
    global.css

## 4) Domain-Driven Frontend
Each tool should be implemented as a "feature module" containing:
- **domain/**: pure logic (no UI, no browser APIs)
- **ui/**: React components
- **state/**: local state + persistence
This ensures:
- Calculations can be unit-tested
- UI changes do not risk breaking logic
- Export/import stays stable

## 5) Data Model Requirements
### 5.1 Calculation Entity
Each calculation is a serializable object with:
- id (uuid)
- name (user-defined)
- createdAt, updatedAt
- toolType ("realEstateRental")
- version (for migrations)
- inputs (all parameters)
- optional notes

### 5.2 Versioning and Migration
Exported files must contain:
- schemaVersion: number
- toolType
- payload

When importing, the app must:
- Validate schemaVersion
- If older: migrate in-memory to current version
- If unknown: show a safe error message

## 6) Persistence Strategy (No Backend)
### 6.1 Local Storage
- Store last opened calculations in localStorage
- Keep a list of recent calculations
- Auto-save after every change (debounced)

### 6.2 File Export/Import
- Export as JSON file using Blob + download link
- Import by file picker (drag-and-drop optional)
- Validate with Zod before applying

### 6.3 Excel Export/Import (Feasibility)
Yes, Excel export is possible with pure frontend code.

Options:
1) **Export only** (recommended for MVP)
   - Generate an `.xlsx` using SheetJS
   - Map input fields + results to a simple worksheet layout

2) **Export + Import**
   - Import is possible, but harder because:
     - Users might modify sheet structure
     - Parsing requires a stable template
   - Recommended approach:
     - Only allow import of files previously exported by the app

For MVP, JSON import/export is the most robust.

## 7) Calculation Engine Design
### Key requirement
All calculations must be:
- Pure functions
- Deterministic
- Independent from UI state

Example:
- `calculateRealEstateScenario(inputs) -> outputs`

### Core computation modules
- amortization.ts
  - monthly interest
  - principal repayment
  - remaining balance
  - special repayments
  - interest/repayment splits

- cashflow.ts
  - income growth
  - cost growth
  - net cashflow per month/year
  - cumulative cashflow

- scenarios.ts
  - sell after 10 years
  - hold until fully paid
  - equity return metrics

## 8) UX Requirements
### 8.1 Core Screens for the Real Estate Tool
- Calculation list (create / open / import)
- Inputs screen (tabbed)
  - Property & assumptions
  - Rental income
  - Operating costs
  - Financing blocks
- Results screen
  - Cashflow 10 years
  - Full timeline
  - Scenario comparison
  - KPIs

### 8.2 Editing Experience
- Inline editing for loan blocks and cost items
- Instant recalculation on change
- "Reset to defaults" for each section
- Tooltips for finance terms

## 9) Error Handling
- Inputs must be validated (no negative rent, no 200% interest, etc.)
- Import must show human-readable validation errors
- Calculation engine should never throw uncaught errors

## 10) Testing Strategy
- Unit tests for domain logic
- Snapshot tests for stable outputs
- No need for heavy end-to-end tests for MVP

## 11) Deployment (GitHub Pages)
- Build with Astro static output
- Ensure base path is correct for GitHub Pages
- Use relative asset paths
- No server-side rendering

## 12) Security & Privacy
- No user data leaves the browser
- No analytics by default
- No external API calls required
- All exported files are local-only

## 13) Performance Considerations
- Use memoization for long timeline computations
- Avoid recalculating full amortization schedules if only UI formatting changes
- Prefer yearly aggregation for display, but compute monthly for accuracy

## 14) Future Extensions
- Multi-tool navigation shell
- Comparison mode (multiple calculations side-by-side)
- PDF report export
- Tax modeling (depreciation, income tax, etc.)
