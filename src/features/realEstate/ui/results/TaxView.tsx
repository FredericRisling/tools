import { formatEUR } from '@/lib/format';
import type { YearlyTaxRow } from '../../domain/types';

interface Props {
  taxBreakdown: YearlyTaxRow[];
}

export default function TaxView({ taxBreakdown }: Props) {
  return (
    <div className="overflow-x-auto max-h-96 overflow-y-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 sticky top-0">
          <tr>
            <th className="text-left px-3 py-2 font-medium text-gray-600">Jahr</th>
            <th className="text-right px-3 py-2 font-medium text-gray-600">Mieteinnahmen</th>
            <th className="text-right px-3 py-2 font-medium text-gray-600">Betriebskosten</th>
            <th className="text-right px-3 py-2 font-medium text-gray-600">Zinskosten</th>
            <th className="text-right px-3 py-2 font-medium text-gray-600">Gebäude-AfA</th>
            <th className="text-right px-3 py-2 font-medium text-gray-600">Inventar-AfA</th>
            <th className="text-right px-3 py-2 font-medium text-gray-600">Zu versteuern</th>
            <th className="text-right px-3 py-2 font-medium text-gray-600">Steuerlast</th>
            <th className="text-right px-3 py-2 font-medium text-gray-600">Cashflow n. St.</th>
          </tr>
        </thead>
        <tbody>
          {taxBreakdown.map((row) => (
            <tr key={row.year} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="px-3 py-2 text-gray-900">{row.year}</td>
              <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.rentalIncome)}</td>
              <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.operatingCosts)}</td>
              <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.interestPaid)}</td>
              <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.buildingDepreciation)}</td>
              <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.inventoryDepreciation)}</td>
              <td className={`px-3 py-2 text-right font-medium ${row.taxableIncome < 0 ? 'text-red-600' : 'text-gray-900'}`}>
                {formatEUR(row.taxableIncome)}
                {row.taxableIncome < 0 && (
                  <span className="ml-1 text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded">Verlust</span>
                )}
              </td>
              <td className="px-3 py-2 text-right text-gray-900">{formatEUR(row.taxAmount)}</td>
              <td className={`px-3 py-2 text-right font-medium ${row.afterTaxCashflow < 0 ? 'text-red-600' : 'text-green-700'}`}>
                {formatEUR(row.afterTaxCashflow)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
