import type {
  Calculation,
  PurchaseInputs,
  RentalInputs,
  CostItem,
  LoanBlock,
  TaxInputs,
  InventoryItem,
} from '../domain/types';
import { createDefaultCalculation } from '../domain/defaults';
import { generateId } from '@/lib/id';
import { nowISO } from '@/lib/dates';

export type TabId = 'purchase' | 'rental' | 'costs' | 'financing' | 'tax';

export interface CalculatorState {
  calculation: Calculation;
  activeTab: TabId;
  isDirty: boolean;
}

export type CalculatorAction =
  | { type: 'SET_PURCHASE'; field: keyof PurchaseInputs; value: number }
  | { type: 'SET_RENTAL'; field: keyof RentalInputs; value: number }
  | { type: 'SET_HAUSGELD'; value: number }
  | { type: 'SET_HAUSGELD_INCREASE'; value: number }
  | { type: 'ADD_COST_ITEM' }
  | { type: 'UPDATE_COST_ITEM'; id: string; field: keyof CostItem; value: string | number }
  | { type: 'REMOVE_COST_ITEM'; id: string }
  | { type: 'ADD_LOAN' }
  | { type: 'UPDATE_LOAN'; id: string; field: keyof LoanBlock; value: string | number }
  | { type: 'REMOVE_LOAN'; id: string }
  | { type: 'SET_TAX_ENABLED'; value: boolean }
  | { type: 'SET_TAX_FIELD'; field: keyof TaxInputs; value: number }
  | { type: 'ADD_INVENTORY_ITEM' }
  | { type: 'UPDATE_INVENTORY_ITEM'; id: string; field: keyof InventoryItem; value: string | number }
  | { type: 'REMOVE_INVENTORY_ITEM'; id: string }
  | { type: 'SET_TAB'; tab: TabId }
  | { type: 'SET_NAME'; name: string }
  | { type: 'LOAD_CALCULATION'; calculation: Calculation }
  | { type: 'NEW_CALCULATION' };

export function createInitialState(): CalculatorState {
  return {
    calculation: createDefaultCalculation(),
    activeTab: 'purchase',
    isDirty: false,
  };
}

function updateInputs(state: CalculatorState, updater: (calc: Calculation) => Calculation): CalculatorState {
  const updated = updater(state.calculation);
  return {
    ...state,
    calculation: { ...updated, updatedAt: nowISO() },
    isDirty: true,
  };
}

export function calculatorReducer(state: CalculatorState, action: CalculatorAction): CalculatorState {
  switch (action.type) {
    case 'SET_PURCHASE':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          purchase: { ...c.inputs.purchase, [action.field]: action.value },
        },
      }));

    case 'SET_RENTAL':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          rental: { ...c.inputs.rental, [action.field]: action.value },
        },
      }));

    case 'SET_HAUSGELD':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          operatingCosts: { ...c.inputs.operatingCosts, hausgeld: action.value },
        },
      }));

    case 'SET_HAUSGELD_INCREASE':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          operatingCosts: { ...c.inputs.operatingCosts, hausgeldIncrease: action.value },
        },
      }));

    case 'ADD_COST_ITEM':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          operatingCosts: {
            ...c.inputs.operatingCosts,
            additionalCosts: [
              ...c.inputs.operatingCosts.additionalCosts,
              { id: generateId(), name: '', monthlyAmount: 0, annualIncrease: 2 },
            ],
          },
        },
      }));

    case 'UPDATE_COST_ITEM':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          operatingCosts: {
            ...c.inputs.operatingCosts,
            additionalCosts: c.inputs.operatingCosts.additionalCosts.map((item) =>
              item.id === action.id ? { ...item, [action.field]: action.value } : item,
            ),
          },
        },
      }));

    case 'REMOVE_COST_ITEM':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          operatingCosts: {
            ...c.inputs.operatingCosts,
            additionalCosts: c.inputs.operatingCosts.additionalCosts.filter((item) => item.id !== action.id),
          },
        },
      }));

    case 'ADD_LOAN':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          loans: [
            ...c.inputs.loans,
            {
              id: generateId(),
              name: `Darlehen ${c.inputs.loans.length + 1}`,
              principal: 0,
              interestRatePA: 3.5,
              repaymentRatePA: 2.0,
              termYears: 15,
              annualSpecialRepayment: 0,
              annualRepaymentIncrease: 0,
            },
          ],
        },
      }));

    case 'UPDATE_LOAN':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          loans: c.inputs.loans.map((loan) =>
            loan.id === action.id ? { ...loan, [action.field]: action.value } : loan,
          ),
        },
      }));

    case 'REMOVE_LOAN':
      if (state.calculation.inputs.loans.length <= 1) return state;
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          loans: c.inputs.loans.filter((loan) => loan.id !== action.id),
        },
      }));

    case 'SET_TAX_ENABLED':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          tax: { ...c.inputs.tax, enabled: action.value },
        },
      }));

    case 'SET_TAX_FIELD':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          tax: { ...c.inputs.tax, [action.field]: action.value },
        },
      }));

    case 'ADD_INVENTORY_ITEM':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          tax: {
            ...c.inputs.tax,
            inventoryItems: [
              ...c.inputs.tax.inventoryItems,
              { id: generateId(), name: '', value: 0, depreciationYears: 10 },
            ],
          },
        },
      }));

    case 'UPDATE_INVENTORY_ITEM':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          tax: {
            ...c.inputs.tax,
            inventoryItems: c.inputs.tax.inventoryItems.map((item) =>
              item.id === action.id ? { ...item, [action.field]: action.value } : item,
            ),
          },
        },
      }));

    case 'REMOVE_INVENTORY_ITEM':
      return updateInputs(state, (c) => ({
        ...c,
        inputs: {
          ...c.inputs,
          tax: {
            ...c.inputs.tax,
            inventoryItems: c.inputs.tax.inventoryItems.filter((item) => item.id !== action.id),
          },
        },
      }));

    case 'SET_TAB':
      return { ...state, activeTab: action.tab };

    case 'SET_NAME':
      return updateInputs(state, (c) => ({ ...c, name: action.name }));

    case 'LOAD_CALCULATION':
      return { calculation: action.calculation, activeTab: 'purchase', isDirty: false };

    case 'NEW_CALCULATION':
      return createInitialState();

    default:
      return state;
  }
}
