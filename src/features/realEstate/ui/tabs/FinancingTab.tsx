import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { formatEUR } from '@/lib/format';
import type { LoanBlock } from '../../domain/types';
import type { CalculatorAction } from '../../state/store';

interface Props {
  loans: LoanBlock[];
  dispatch: React.Dispatch<CalculatorAction>;
}

export default function FinancingTab({ loans, dispatch }: Props) {
  return (
    <div className="space-y-4">
      {loans.map((loan) => {
        const monthlyRate = (loan.principal * (loan.interestRatePA / 100 + loan.repaymentRatePA / 100)) / 12;

        return (
          <Card key={loan.id} className="relative">
            <div className="flex items-center justify-between mb-4">
              <input
                type="text"
                value={loan.name}
                onChange={(e) => dispatch({ type: 'UPDATE_LOAN', id: loan.id, field: 'name', value: e.target.value })}
                className="text-lg font-semibold text-gray-900 bg-transparent border-none outline-none focus:ring-0 p-0"
              />
              {loans.length > 1 && (
                <Button variant="danger" size="sm" onClick={() => dispatch({ type: 'REMOVE_LOAN', id: loan.id })}>
                  Entfernen
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Input
                label="Darlehensbetrag"
                type="number"
                value={loan.principal}
                onChange={(v) => dispatch({ type: 'UPDATE_LOAN', id: loan.id, field: 'principal', value: parseFloat(v) || 0 })}
                suffix="EUR"
                min={0}
                step={1000}
              />
              <Input
                label="Sollzinssatz p.a."
                type="number"
                value={loan.interestRatePA}
                onChange={(v) => dispatch({ type: 'UPDATE_LOAN', id: loan.id, field: 'interestRatePA', value: parseFloat(v) || 0 })}
                suffix="%"
                min={0}
                max={20}
                step={0.05}
              />
              <Input
                label="Anfängliche Tilgung p.a."
                type="number"
                value={loan.repaymentRatePA}
                onChange={(v) => dispatch({ type: 'UPDATE_LOAN', id: loan.id, field: 'repaymentRatePA', value: parseFloat(v) || 0 })}
                suffix="%"
                min={0}
                max={50}
                step={0.1}
                tooltip="Tilgungssatz im ersten Jahr"
              />
              <Input
                label="Zinsbindung"
                type="number"
                value={loan.termYears}
                onChange={(v) => dispatch({ type: 'UPDATE_LOAN', id: loan.id, field: 'termYears', value: parseInt(v) || 1 })}
                suffix="Jahre"
                min={1}
                max={50}
                step={1}
              />
              <Input
                label="Jährliche Sondertilgung"
                type="number"
                value={loan.annualSpecialRepayment}
                onChange={(v) => dispatch({ type: 'UPDATE_LOAN', id: loan.id, field: 'annualSpecialRepayment', value: parseFloat(v) || 0 })}
                suffix="EUR/Jahr"
                min={0}
                step={500}
              />
              <Input
                label="Tilgungserhöhung p.a."
                type="number"
                value={loan.annualRepaymentIncrease}
                onChange={(v) => dispatch({ type: 'UPDATE_LOAN', id: loan.id, field: 'annualRepaymentIncrease', value: parseFloat(v) || 0 })}
                suffix="%"
                min={0}
                max={10}
                step={0.5}
              />
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100">
              <p className="text-sm text-gray-600">
                Monatliche Rate: <span className="font-semibold text-gray-900">{formatEUR(monthlyRate)}</span>
              </p>
            </div>
          </Card>
        );
      })}

      <Button variant="secondary" onClick={() => dispatch({ type: 'ADD_LOAN' })}>
        + Darlehen hinzufügen
      </Button>
    </div>
  );
}
