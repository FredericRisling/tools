import { useState } from 'react';
import Tabs from '@/components/ui/Tabs';
import ScenarioComparison from './ScenarioComparison';
import CashflowTable from './CashflowTable';
import LoanSummaryTable from './LoanSummaryTable';
import TaxView from './TaxView';
import type { CalculationResults } from '../../domain/types';

interface Props {
  results: CalculationResults;
  taxEnabled: boolean;
}

const baseTabs = [
  { id: 'scenarios', label: 'Szenarien' },
  { id: 'cashflow', label: 'Cashflow' },
  { id: 'loans', label: 'Darlehen' },
];

export default function ResultsPanel({ results, taxEnabled }: Props) {
  const [activeTab, setActiveTab] = useState('scenarios');

  const tabs = taxEnabled
    ? [...baseTabs, { id: 'tax', label: 'Steuer' }]
    : baseTabs;

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-4">Ergebnisse</h2>
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="mt-6">
        {activeTab === 'scenarios' && (
          <ScenarioComparison sell={results.scenarioSell} hold={results.scenarioHold} />
        )}
        {activeTab === 'cashflow' && (
          <CashflowTable monthly={results.monthlyCashflow} yearly={results.yearlyCashflow} />
        )}
        {activeTab === 'loans' && (
          <LoanSummaryTable amortizations={results.loanAmortizations} />
        )}
        {activeTab === 'tax' && results.taxBreakdown && (
          <TaxView taxBreakdown={results.taxBreakdown} />
        )}
      </div>
    </div>
  );
}
