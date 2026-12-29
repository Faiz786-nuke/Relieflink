import { clsx } from 'clsx';

interface GaugeProps {
  /** 0 to 100 */
  percent: number;
  label: string;
  className?: string;
}

/** The tank's scale laid on its side. Marks sit at each quarter. */
export function Gauge({ percent, label, className }: GaugeProps) {
  const value = Math.max(0, Math.min(100, percent));
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      className={clsx('relative h-3 overflow-hidden rounded-sm bg-brand-soft', className)}
    >
      <div className="animate-gauge h-full rounded-r-sm bg-brand" style={{ width: `${value}%` }} />
      {[25, 50, 75].map((mark) => (
        <span
          key={mark}
          className={clsx('absolute bottom-0 h-1.5 w-px', mark < value ? 'bg-brand-on/70' : 'bg-brand/50')}
          style={{ left: `${mark}%` }}
        />
      ))}
    </div>
  );
}
