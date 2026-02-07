import Input from '@/components/ui/Input';
import type { PurchaseInputs } from '../../domain/types';
import type { CalculatorAction } from '../../state/store';

interface Props {
  purchase: PurchaseInputs;
  dispatch: React.Dispatch<CalculatorAction>;
}

export default function PurchaseTab({ purchase, dispatch }: Props) {
  const set = (field: keyof PurchaseInputs, value: string) => {
    dispatch({ type: 'SET_PURCHASE', field, value: parseFloat(value) || 0 });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Input
        label="Kaufpreis"
        type="number"
        value={purchase.purchasePrice}
        onChange={(v) => set('purchasePrice', v)}
        suffix="EUR"
        min={0}
        step={1000}
      />
      <Input
        label="Eigenkapital"
        type="number"
        value={purchase.equity}
        onChange={(v) => set('equity', v)}
        suffix="EUR"
        min={0}
        step={1000}
      />
      <Input
        label="Erwartete Wertsteigerung p.a."
        type="number"
        value={purchase.valueGrowthPA}
        onChange={(v) => set('valueGrowthPA', v)}
        suffix="%"
        min={-10}
        max={20}
        step={0.1}
      />
      <Input
        label="Erwerbsnebenkosten"
        type="number"
        value={purchase.acquisitionCosts}
        onChange={(v) => set('acquisitionCosts', v)}
        suffix="EUR"
        min={0}
        step={100}
        tooltip="Grunderwerbsteuer, Notar, Makler"
      />
    </div>
  );
}
