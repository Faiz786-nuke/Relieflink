import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { clsx } from 'clsx';

export function PageHeader({ title, intro, actions }: { title: string; intro?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="page flex flex-col gap-6 py-10 sm:py-12 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-4xl sm:text-5xl">{title}</h1>
          {intro && <p className="mt-3 max-w-prose text-lg text-muted">{intro}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </header>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx('rounded-card border border-line bg-surface', className)}>{children}</div>;
}

export interface Stat {
  label: string;
  value: string;
  note?: string;
}

/** One ruled strip of figures. */
export function StatStrip({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <dl className={clsx('grid grid-cols-2 overflow-hidden rounded-card border border-line bg-line gap-px lg:grid-cols-4', className)}>
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col bg-surface p-4 sm:p-5">
          <dt className="text-sm text-muted">{stat.label}</dt>
          <dd className="mt-1 text-2xl font-semibold sm:text-3xl">{stat.value}</dd>
          {stat.note && <dd className="mt-1 text-sm text-muted">{stat.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-line-strong px-6 py-12 text-center">
      <Icon aria-hidden className="h-8 w-8 text-muted" />
      <h3 className="mt-3 text-xl">{title}</h3>
      <p className="mt-1 max-w-md text-muted">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

type Tone = 'neutral' | 'brand' | 'ok' | 'warn' | 'danger';

const TONES: Record<Tone, string> = {
  neutral: 'bg-sunk text-ink',
  brand: 'bg-brand-soft text-brand',
  ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-soft text-warn',
  danger: 'bg-danger-soft text-danger',
};

export function Tag({ tone = 'neutral', icon: Icon, children }: { tone?: Tone; icon?: LucideIcon; children: ReactNode }) {
  return (
    <span className={clsx('inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-0.5 text-sm font-semibold', TONES[tone])}>
      {Icon && <Icon aria-hidden className="h-3.5 w-3.5" />}
      {children}
    </span>
  );
}

export function Notice({ tone = 'warn', icon: Icon, title, children }: { tone?: 'warn' | 'danger' | 'brand' | 'ok'; icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <div className={clsx('flex gap-3 rounded-card p-4', TONES[tone])}>
      <Icon aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
      <div>
        <p className="font-semibold">{title}</p>
        <div className="mt-0.5 text-ink">{children}</div>
      </div>
    </div>
  );
}
