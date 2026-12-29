import type { ReactNode } from 'react';
import { formatCurrency, formatRelative } from '@/shared/lib/format';
import { Card } from '@/shared/ui/layout';

export interface Activity {
  id: string;
  title: string;
  detail?: string;
  createdAt: string;
  amount: number;
  status: ReactNode;
}

export function ActivityList({ items }: { items: Activity[] }) {
  return (
    <Card>
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-4 p-4 sm:px-5">
            <div className="min-w-0">
              <p className="font-semibold">{item.title}</p>
              <p className="text-sm text-muted">{formatRelative(item.createdAt)}{item.detail && `, ${item.detail}`}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row-reverse sm:items-center sm:gap-4">
              {item.amount > 0 && <p className="min-w-16 text-right font-semibold tabular-nums">{formatCurrency(item.amount)}</p>}
              {item.status}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
