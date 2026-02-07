import Input from '@/components/ui/Input';
import type { RentalInputs } from '../../domain/types';
import type { CalculatorAction } from '../../state/store';

interface Props {
  rental: RentalInputs;
  dispatch: React.Dispatch<CalculatorAction>;
}

export default function RentalTab({ rental, dispatch }: Props) {
  const set = (field: keyof RentalInputs, value: string) => {
    dispatch({ type: 'SET_RENTAL', field, value: parseFloat(value) || 0 });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Input
        label="Monatliche Kaltmiete"
        type="number"
        value={rental.monthlyRent}
        onChange={(v) => set('monthlyRent', v)}
        suffix="EUR/Monat"
        min={0}
        step={50}
      />
      <Input
        label="Jährliche Mietsteigerung"
        type="number"
        value={rental.annualRentIncrease}
        onChange={(v) => set('annualRentIncrease', v)}
        suffix="%"
        min={-5}
        max={20}
        step={0.1}
      />
    </div>
  );
}
