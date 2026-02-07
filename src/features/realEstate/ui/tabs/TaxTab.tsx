import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import type { TaxInputs } from '../../domain/types';
import type { CalculatorAction } from '../../state/store';

interface Props {
  tax: TaxInputs;
  dispatch: React.Dispatch<CalculatorAction>;
}

export default function TaxTab({ tax, dispatch }: Props) {
  return (
    <div className="space-y-6">
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={tax.enabled}
          onChange={(e) => dispatch({ type: 'SET_TAX_ENABLED', value: e.target.checked })}
          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        <span className="text-sm font-medium text-gray-700">Steuerberechnung aktivieren</span>
      </label>

      {!tax.enabled ? (
        <p className="text-sm text-gray-500 bg-gray-50 rounded-md p-4">
          Steuerberechnung ist deaktiviert. Es werden nur Vorsteuer-Cashflows angezeigt.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Persönlicher Grenzsteuersatz"
              type="number"
              value={tax.marginalTaxRate}
              onChange={(v) => dispatch({ type: 'SET_TAX_FIELD', field: 'marginalTaxRate', value: parseFloat(v) || 0 })}
              suffix="%"
              min={0}
              max={100}
              step={1}
            />
            <Input
              label="Gebäudeanteil"
              type="number"
              value={tax.buildingSharePercent}
              onChange={(v) => dispatch({ type: 'SET_TAX_FIELD', field: 'buildingSharePercent', value: parseFloat(v) || 0 })}
              suffix="%"
              min={0}
              max={100}
              step={1}
              tooltip="Anteil des Gebäudes am Gesamtkaufpreis (Grundstück ist nicht abschreibbar)"
            />
            <Input
              label="AfA-Satz p.a."
              type="number"
              value={tax.afaRatePA}
              onChange={(v) => dispatch({ type: 'SET_TAX_FIELD', field: 'afaRatePA', value: parseFloat(v) || 0 })}
              suffix="%"
              min={0}
              max={10}
              step={0.5}
              tooltip="Typisch: 2% für Altbau, 3% für Neubau ab 2023"
            />
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Inventar (bewegliche Wirtschaftsgüter)</h4>
            {tax.inventoryItems.length > 0 && (
              <div className="space-y-3">
                {tax.inventoryItems.map((item) => (
                  <div key={item.id} className="flex items-end gap-3 p-3 bg-gray-50 rounded-md">
                    <Input
                      label="Name"
                      type="text"
                      value={item.name}
                      onChange={(v) =>
                        dispatch({ type: 'UPDATE_INVENTORY_ITEM', id: item.id, field: 'name', value: v })
                      }
                      className="flex-1"
                    />
                    <Input
                      label="Wert"
                      type="number"
                      value={item.value}
                      onChange={(v) =>
                        dispatch({ type: 'UPDATE_INVENTORY_ITEM', id: item.id, field: 'value', value: parseFloat(v) || 0 })
                      }
                      suffix="EUR"
                      min={0}
                      className="w-36"
                    />
                    <Input
                      label="Abschreibung"
                      type="number"
                      value={item.depreciationYears}
                      onChange={(v) =>
                        dispatch({ type: 'UPDATE_INVENTORY_ITEM', id: item.id, field: 'depreciationYears', value: parseInt(v) || 1 })
                      }
                      suffix="Jahre"
                      min={1}
                      max={50}
                      className="w-32"
                    />
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => dispatch({ type: 'REMOVE_INVENTORY_ITEM', id: item.id })}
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
              onClick={() => dispatch({ type: 'ADD_INVENTORY_ITEM' })}
              className="mt-3"
            >
              + Inventargegenstand hinzufügen
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
