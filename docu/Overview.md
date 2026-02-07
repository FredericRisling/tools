# Finance Toolbox – Overview

## Vision
As a private investor, I want a lightweight, fast, and reliable web application that replaces my personal finance spreadsheets. The goal is to create and manage financial calculations in a structured way, with reusable templates, consistent assumptions, and export/import support — without requiring any backend server.

The application will be hosted as a static site (GitHub Pages) and run entirely in the browser.

## Product Scope
The application will be a collection of multiple independent calculation tools, such as:

- Budgeting / monthly cashflow planning
- Loan calculator (single loan)
- Multi-loan financing calculator (loan components)
- Real estate rental investment calculator (priority for MVP)
- ETF savings plan calculator

Each tool allows users to:
- Create a new calculation
- Import a previous calculation file
- Modify values and instantly see updated results
- Export and store the calculation locally for later use

## Key Principles
- **No backend required**: everything runs client-side
- **Session persistence**: calculations can be stored locally
- **Deterministic outputs**: same inputs always yield same results
- **Spreadsheet replacement**: strong structure and less manual work
- **Investor-first UX**: optimized for real decision-making

## MVP Tool: Berlin Rental Property Investment Calculator
The first implemented tool will focus on rental real estate investments, optimized for typical Berlin scenarios (common fees, conservative assumptions, 10-year holding period relevance due to German tax rules).

### Required Input Categories
#### Property & Purchase
- Purchase price
- Additional acquisition costs (e.g. notary, tax, broker) (optional but recommended)
- Initial equity invested (cash)
- Expected annual property value growth (e.g. 2% p.a.)

#### Rental Income
- Monthly rent
- Expected annual rent increase (%)

#### Operating Costs
- Monthly Hausgeld (condo fee)
- Additional monthly costs (e.g. internet, electricity, maintenance reserves)
- For each cost item: annual increase (%)

#### Financing (Multiple Loan Components)
Users can define multiple loan blocks. Each loan block includes:
- Monthly


## The page should be in german
