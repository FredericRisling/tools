import Card from '@/components/ui/Card';
import { formatEUR, formatPercent, formatNumber } from '@/lib/format';
import type { ScenarioSellResult, ScenarioHoldResult } from '../../domain/types';

interface Props {
  sell: ScenarioSellResult;
  hold: ScenarioHoldResult;
}

function KPI({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-600">{label}</span>
      <span className={`text-sm font-semibold ${highlight ? 'text-green-700' : 'text-gray-900'}`}>
        {value}
      </span>
    </div>
  );
}

export default function ScenarioComparison({ sell, hold }: Props) {
  const holdYears = Math.ceil(hold.monthsToDebtFree / 12);
  const holdMonthsRemainder = hold.monthsToDebtFree % 12;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card title="Szenario A: Verkauf nach 10 Jahren">
        <div className="space-y-0">
          <KPI label="Verkaufspreis" value={formatEUR(sell.salePrice)} />
          <KPI label="Restschuld nach 10 Jahren" value={formatEUR(sell.remainingDebtAt10Y)} />
          <KPI label="Verkaufserlös" value={formatEUR(sell.saleProceeds)} />
          <KPI label="Kumulierter Cashflow (10 J.)" value={formatEUR(sell.cumulativeCashflow10Y)} />
          <KPI label="Endwert Eigenkapital" value={formatEUR(sell.equityEndValue)} highlight />
          <KPI label="Eigenkapitalmultiplikator" value={`${formatNumber(sell.equityMultiple)}x`} highlight />
          <KPI
            label="IRR (jährliche Rendite)"
            value={sell.irr !== null ? formatPercent(sell.irr) : 'n/a'}
            highlight={sell.irr !== null}
          />
        </div>
      </Card>

      <Card title="Szenario B: Halten bis schuldenfrei">
        <div className="space-y-0">
          <KPI
            label="Dauer bis Schuldenfreiheit"
            value={`${holdYears} Jahre${holdMonthsRemainder > 0 ? `, ${holdMonthsRemainder} Monate` : ''}`}
          />
          <KPI label="Endwert Immobilie" value={formatEUR(hold.finalPropertyValue)} />
          <KPI label="Gesamtzinsen bezahlt" value={formatEUR(hold.totalInterestPaid)} />
          <KPI label="Gesamter Cashflow" value={formatEUR(hold.totalCashflow)} />
          <KPI label="Endvermögen" value={formatEUR(hold.finalWealth)} highlight />
          <KPI label="Gewinn vs. Eigenkapital" value={formatEUR(hold.profitVsEquity)} highlight />
        </div>
      </Card>
    </div>
  );
}
