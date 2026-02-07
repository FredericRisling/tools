import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import type { OperatingCostInputs } from '../../domain/types';
import type { CalculatorAction } from '../../state/store';

interface Props {
  costs: OperatingCostInputs;
  dispatch: React.Dispatch<CalculatorAction>;
}

export default function CostsTab({ costs, dispatch }: Props) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Hausgeld"
          type="number"
          value={costs.hausgeld}
          onChange={(v) => dispatch({ type: 'SET_HAUSGELD', value: parseFloat(v) || 0 })}
          suffix="EUR/Monat"
          min={0}
          step={10}
        />
        <Input
          label="Hausgeld jährliche Steigerung"
          type="number"
          value={costs.hausgeldIncrease}
          onChange={(v) => dispatch({ type: 'SET_HAUSGELD_INCREASE', value: parseFloat(v) || 0 })}
          suffix="%"
          min={-5}
          max={20}
          step={0.1}
        />
      </div>

      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Zusätzliche Kosten</h4>
        {costs.additionalCosts.length > 0 && (
          <div className="space-y-3">
            {costs.additionalCosts.map((item) => (
              <div key={item.id} className="flex items-end gap-3 p-3 bg-gray-50 rounded-md">
                <Input
                  label="Name"
                  type="text"
                  value={item.name}
                  onChange={(v) => dispatch({ type: 'UPDATE_COST_ITEM', id: item.id, field: 'name', value: v })}
                  className="flex-1"
                />
                <Input
                  label="Betrag"
                  type="number"
                  value={item.monthlyAmount}
                  onChange={(v) =>
                    dispatch({ type: 'UPDATE_COST_ITEM', id: item.id, field: 'monthlyAmount', value: parseFloat(v) || 0 })
                  }
                  suffix="EUR/Monat"
                  min={0}
                  className="w-40"
                />
                <Input
                  label="Steigerung"
                  type="number"
                  value={item.annualIncrease}
                  onChange={(v) =>
                    dispatch({ type: 'UPDATE_COST_ITEM', id: item.id, field: 'annualIncrease', value: parseFloat(v) || 0 })
                  }
                  suffix="%"
                  className="w-28"
                />
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => dispatch({ type: 'REMOVE_COST_ITEM', id: item.id })}
                >
                  Entfernen
                </Button>
              </div>
            ))}
          </div>
        )}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => dispatch({ type: 'ADD_COST_ITEM' })}
          className="mt-3"
        >
          + Kostenposition hinzufügen
        </Button>
      </div>
    </div>
  );
}
