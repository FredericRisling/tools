import { useReducer, useMemo, useEffect, useRef } from 'react';
import Tabs from '@/components/ui/Tabs';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import PurchaseTab from './tabs/PurchaseTab';
import RentalTab from './tabs/RentalTab';
import CostsTab from './tabs/CostsTab';
import FinancingTab from './tabs/FinancingTab';
import TaxTab from './tabs/TaxTab';
import ResultsPanel from './results/ResultsPanel';
import ExportImportPanel from './ExportImportPanel';
import { calculatorReducer, createInitialState } from '../state/store';
import { saveCalculation, loadCalculation } from '../state/persistence';
import { calculateRealEstateScenario } from '../domain/calculator';
import type { TabId } from '../state/store';

const INPUT_TABS = [
  { id: 'purchase' as TabId, label: 'Objekt' },
  { id: 'rental' as TabId, label: 'Miete' },
  { id: 'costs' as TabId, label: 'Kosten' },
  { id: 'financing' as TabId, label: 'Finanzierung' },
  { id: 'tax' as TabId, label: 'Steuer' },
];

export default function RealEstateCalculator() {
  const [state, dispatch] = useReducer(calculatorReducer, undefined, () => {
    const saved = loadCalculation();
    if (saved) return { calculation: saved, activeTab: 'purchase' as TabId, isDirty: false };
    return createInitialState();
  });

  const { calculation, activeTab, isDirty } = state;
  const { inputs } = calculation;

  // Auto-save debounced
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => {
    if (!isDirty) return;
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      saveCalculation(calculation);
    }, 500);
    return () => clearTimeout(timeoutRef.current);
  }, [calculation, isDirty]);

  // Compute results
  const results = useMemo(() => calculateRealEstateScenario(inputs), [inputs]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={calculation.name}
            onChange={(e) => dispatch({ type: 'SET_NAME', name: e.target.value })}
            className="text-2xl font-bold text-gray-900 bg-transparent border-none outline-none focus:ring-0 p-0 min-w-0"
          />
          {isDirty && <span className="text-xs text-gray-400">Nicht gespeichert</span>}
        </div>
        <div className="flex items-center gap-3">
          <ExportImportPanel
            calculation={calculation}
            onImport={(c) => dispatch({ type: 'LOAD_CALCULATION', calculation: c })}
          />
          <Button variant="ghost" size="sm" onClick={() => dispatch({ type: 'NEW_CALCULATION' })}>
            Neue Berechnung
          </Button>
        </div>
      </div>

      {/* Input Section */}
      <Card>
        <Tabs
          tabs={INPUT_TABS}
          activeTab={activeTab}
          onTabChange={(id) => dispatch({ type: 'SET_TAB', tab: id as TabId })}
        />
        <div className="mt-6">
          {activeTab === 'purchase' && <PurchaseTab purchase={inputs.purchase} dispatch={dispatch} />}
          {activeTab === 'rental' && <RentalTab rental={inputs.rental} dispatch={dispatch} />}
          {activeTab === 'costs' && <CostsTab costs={inputs.operatingCosts} dispatch={dispatch} />}
          {activeTab === 'financing' && <FinancingTab loans={inputs.loans} dispatch={dispatch} />}
          {activeTab === 'tax' && <TaxTab tax={inputs.tax} dispatch={dispatch} />}
        </div>
      </Card>

      {/* Results Section */}
      <ResultsPanel results={results} taxEnabled={inputs.tax.enabled} />
    </div>
  );
}
