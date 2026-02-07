import { formatEUR } from '@/lib/format';
import type { LoanAmortizationResult } from '../../domain/types';

interface Props {
  amortizations: LoanAmortizationResult[];
}

export default function LoanSummaryTable({ amortizations }: Props) {
  return (
    <div className="space-y-6">
      {amortizations.map((loan) => {
        const years = Math.ceil(loan.monthsToRepay / 12);
        const yearlySnapshots = [];

        for (let y = 1; y <= years; y++) {
          const monthIndex = Math.min(y * 12, loan.schedule.length) - 1;
          const row = loan.schedule[monthIndex];
          if (!row) continue;

          const monthsForYear = loan.schedule.filter(
            (r) => r.month > (y - 1) * 12 && r.month <= y * 12,
          );
          const yearInterest = monthsForYear.reduce((s, r) => s + r.interest, 0);
          const yearPrincipal = monthsForYear.reduce((s, r) => s + r.principal + r.specialRepayment, 0);

          yearlySnapshots.push({
            year: y,
            remainingDebt: row.remainingDebt,
            yearInterest,
            yearPrincipal,
          });
        }

        return (
          <div key={loan.loanId}>
            <h4 className="text-sm font-semibold text-gray-900 mb-2">{loan.loanName}</h4>
            <div className="text-xs text-gray-500 mb-2">
              Gesamtzinsen: {formatEUR(loan.totalInterest)} | Laufzeit: {loan.monthsToRepay} Monate
            </div>
            <div className="overflow-x-auto max-h-64 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium text-gray-600">Jahr</th>
                    <th className="text-right px-3 py-2 font-medium text-gray-600">Zinsen (Jahr)</th>
                    <th className="text-right px-3 py-2 font-medium text-gray-600">Tilgung (Jahr)</th>
                    <th className="text-right px-3 py-2 font-medium text-gray-600">Restschuld</th>
                  </tr>
                </thead>
                <tbody>
                  {yearlySnapshots.map((snap) => (
                    <tr key={snap.year} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-3 py-2 text-gray-900">{snap.year}</td>
                      <td className="px-3 py-2 text-right text-gray-900">{formatEUR(snap.yearInterest)}</td>
                      <td className="px-3 py-2 text-right text-gray-900">{formatEUR(snap.yearPrincipal)}</td>
                      <td className="px-3 py-2 text-right text-gray-900">{formatEUR(snap.remainingDebt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
