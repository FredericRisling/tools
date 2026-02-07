import { useState } from 'react';
import { formatEUR } from '@/lib/format';
import type { MonthlyCashflowRow, YearlyCashflowRow } from '../../domain/types';

interface Props {
  monthly: MonthlyCashflowRow[];
  yearly: YearlyCashflowRow[];
}

type View = 'yearly-10' | 'monthly-10' | 'yearly-full';

export default function CashflowTable({ monthly, yearly }: Props) {
  const [view, setView] = useState<View>('yearly-10');

  const monthly10 = monthly.slice(0, 120);
  const yearly10 = yearly.slice(0, 10);

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {[
          { id: 'yearly-10' as View, label: 'Jährlich (10 J.)' },
          { id: 'monthly-10' as View, label: 'Monatlich (10 J.)' },
          { id: 'yearly-full' as View, label: 'Jährlich (Gesamt)' },
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => setView(btn.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              view === btn.id
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto max-h-96 overflow-y-auto">
        {view === 'monthly-10' ? (
          <MonthlyTable rows={monthly10} />
        ) : (
          <YearlyTable rows={view === 'yearly-10' ? yearly10 : yearly} />
        )}
      </div>
    </div>
  );
}

function YearlyTable({ rows }: { rows: YearlyCashflowRow[] }) {
  return (
    <table className="w-full text-sm">
      <thead className="bg-gray-50 sticky top-0">
        <tr>
          <th className="text-left px-3 py-2 font-medium text-gray-600">Jahr</th>
          <th className="text-right px-3 py-2 font-medium text-gray-600">Miete</th>
          <th className="text-right px-3 py-2 font-medium text-gray-600">Kosten</th>
          <th className="text-right px-3 py-2 font-medium text-gray-600">Schuldendienst</th>
          <th className="text-right px-3 py-2 font-medium text-gray-600">Netto</th>
          <th className="text-right px-3 py-2 font-medium text-gray-600">Kumuliert</th>
          <th className="text-right px-3 py-2 font-medium text-gray-600">Immobilienwert</th>
          <th className="text-right px-3 py-2 font-medium text-gray-600">Restschuld</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.year} className="border-b border-gray-100 hover:bg-gray-50">
            <td className="px-3 py-2 text-gray-900">{row.year}</td>
            <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.rent)}</td>
            <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.totalCosts)}</td>
            <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.debtService)}</td>
            <td className={`px-3 py-2 text-right font-medium ${row.netCashflow < 0 ? 'text-red-600' : 'text-green-700'}`}>
              {formatEUR(row.netCashflow)}
            </td>
            <td className={`px-3 py-2 text-right ${row.cumulativeCashflow < 0 ? 'text-red-600' : 'text-green-700'}`}>
              {formatEUR(row.cumulativeCashflow)}
            </td>
            <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.propertyValue)}</td>
            <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.totalRemainingDebt)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function MonthlyTable({ rows }: { rows: MonthlyCashflowRow[] }) {
  return (
    <table className="w-full text-sm">
      <thead className="bg-gray-50 sticky top-0">
        <tr>
          <th className="text-left px-3 py-2 font-medium text-gray-600">Monat</th>
          <th className="text-right px-3 py-2 font-medium text-gray-600">Miete</th>
          <th className="text-right px-3 py-2 font-medium text-gray-600">Kosten</th>
          <th className="text-right px-3 py-2 font-medium text-gray-600">Schuldendienst</th>
          <th className="text-right px-3 py-2 font-medium text-gray-600">Netto</th>
          <th className="text-right px-3 py-2 font-medium text-gray-600">Kumuliert</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.month} className="border-b border-gray-100 hover:bg-gray-50">
            <td className="px-3 py-2 text-gray-900">{row.month}</td>
            <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.rent)}</td>
            <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.totalCosts)}</td>
            <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.debtService)}</td>
            <td className={`px-3 py-2 text-right font-medium ${row.netCashflow < 0 ? 'text-red-600' : 'text-green-700'}`}>
              {formatEUR(row.netCashflow)}
            </td>
            <td className={`px-3 py-2 text-right ${row.cumulativeCashflow < 0 ? 'text-red-600' : 'text-green-700'}`}>
              {formatEUR(row.cumulativeCashflow)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
