import { useState } from 'react';
import { CheckCircle2, Download, FileText, Info } from 'lucide-react';
import type { Account } from '@/domain/account';
import { cartTotal, type Donation } from '@/domain/donation';
import { useDonations } from '@/features/donations/queries';
import { formatCurrency, formatDate, plural } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { SelectField } from '@/shared/ui/Field';
import { EmptyState, Notice } from '@/shared/ui/layout';
import { QueryState } from '@/shared/ui/QueryState';
import { downloadReceipt, downloadYearlyReport } from './receipt-files';

/** The prototype assumed 30% of a donation comes back at tax time. */
const ESTIMATED_RATE = 0.3;
const yearOf = (donation: Donation) => new Date(donation.createdAt).getUTCFullYear();

function Receipts({ donorName, donations }: { donorName: string; donations: Donation[] }) {
  const years = [...new Set(donations.map(yearOf))].sort((a, b) => b - a);
  const [year, setYear] = useState(years[0]);
  const [done, setDone] = useState('');
  if (year === undefined) {
    return <EmptyState icon={FileText} title="No receipts yet">Each donation you make adds a receipt here.</EmptyState>;
  }

  const shown = donations.filter((donation) => yearOf(donation) === year);
  const total = cartTotal(shown);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <SelectField className="min-w-32 flex-1" label="Year" value={year} onChange={(event) => setYear(Number(event.target.value))}>
          {years.map((item) => <option key={item}>{item}</option>)}
        </SelectField>
        <Button onClick={() => { downloadYearlyReport(donorName, year, shown); setDone(`${year} report downloaded.`); }}>
          <Download aria-hidden className="h-5 w-5" /> Download {year} report
        </Button>
      </div>

      <dl className="grid grid-cols-3 gap-3 rounded-control bg-canvas p-4">
        {[['Donated', formatCurrency(total)], ['Receipts', String(shown.length)], ['Estimated deduction', formatCurrency(Math.round(total * ESTIMATED_RATE))]].map(([label, value]) => (
          <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="text-xl font-semibold">{value}</dd></div>
        ))}
      </dl>

      <ul className="divide-y divide-line">
        {shown.map((donation) => (
          <li key={donation.id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{donation.campaignTitle}</p>
              <p className="text-sm text-muted">{formatDate(donation.createdAt)}, {donation.receiptId}</p>
            </div>
            <p className="font-semibold tabular-nums">{formatCurrency(donation.amount)}</p>
            <button
              type="button"
              aria-label={`Download receipt ${donation.receiptId}`}
              onClick={() => { downloadReceipt(donorName, donation); setDone(`Receipt ${donation.receiptId} downloaded.`); }}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-control text-brand hover:bg-brand-soft"
            >
              <Download aria-hidden className="h-5 w-5" />
            </button>
          </li>
        ))}
      </ul>

      <p role="status" className="flex items-center gap-2 font-semibold text-ok empty:hidden">
        {done && <><CheckCircle2 aria-hidden className="h-5 w-5" /> {done}</>}
      </p>
      <Notice tone="brand" icon={Info} title="These are sample receipts">
        ReliefLink is a demo, not a registered nonprofit. Nothing here can be used on a tax return. {plural(donations.length, 'receipt')} in total.
      </Notice>
    </div>
  );
}

export function ReceiptsDialog({ open, onClose, account }: { open: boolean; onClose: () => void; account: Account }) {
  const donations = useDonations();
  return (
    <Dialog open={open} onClose={onClose} title="Tax receipts" size="lg">
      <QueryState query={donations}>{(data) => <Receipts donorName={account.name} donations={data} />}</QueryState>
    </Dialog>
  );
}
