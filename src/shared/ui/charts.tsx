import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Card } from './layout';

export interface Datum {
  label: string;
  value: number;
}

interface ChartProps {
  title: string;
  /** What the bars measure, for the caption and the table heading. */
  measure: string;
  dimension: string;
  data: Datum[];
  format: (value: number) => string;
}

function ChartFrame({ title, measure, dimension, data, format, children }: ChartProps & { children: ReactNode }) {
  return (
    <Card className="flex flex-col p-5 sm:p-6">
      <h3 className="text-xl">{title}</h3>
      <p className="text-sm text-muted">{measure}</p>
      <div className="mt-6 flex-1">{children}</div>
      <details className="mt-5 border-t border-line pt-3 text-sm">
        <summary className="cursor-pointer rounded-sm py-1 font-semibold text-brand">View as table</summary>
        <table className="mt-2 w-full">
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th scope="col" className="py-1.5 font-medium">{dimension}</th>
              <th scope="col" className="py-1.5 text-right font-medium">{measure}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((datum) => (
              <tr key={datum.label} className="border-b border-line last:border-0">
                <th scope="row" className="py-1.5 text-left font-normal">{datum.label}</th>
                <td className="py-1.5 text-right tabular-nums">{format(datum.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </Card>
  );
}

const Tip = ({ value, label, className }: { value: string; label: string; className: string }) => (
  <span
    className={clsx(
      'pointer-events-none absolute z-10 whitespace-nowrap rounded bg-ink px-2 py-1 text-sm text-canvas opacity-0 transition-opacity group-hover:opacity-100',
      className,
    )}
  >
    <strong>{value}</strong> {label}
  </span>
);

/** Magnitude across categories. Every bar carries its value, so there is no axis. */
export function BarChart(props: ChartProps) {
  const max = Math.max(...props.data.map((datum) => datum.value));
  return (
    <ChartFrame {...props}>
      <ul className="space-y-3">
        {props.data.map((datum) => (
          <li key={datum.label} className="group grid grid-cols-[7.5rem_1fr] items-center gap-3 text-sm">
            <span className="text-muted">{datum.label}</span>
            <span className="flex items-center gap-2">
              <span className="flex-1">
                <span
                  className="animate-gauge block h-5 rounded-r bg-series transition-opacity group-hover:opacity-80"
                  style={{ width: `${(datum.value / max) * 100}%` }}
                />
              </span>
              <span className="w-16 text-right font-semibold tabular-nums">{props.format(datum.value)}</span>
            </span>
          </li>
        ))}
      </ul>
    </ChartFrame>
  );
}

/** Change over a handful of periods. The peak is labelled; the rest is on hover and in the table. */
export function ColumnChart({ ticks, formatTick, ...props }: ChartProps & { ticks: number[]; formatTick: (value: number) => string }) {
  const top = Math.max(...ticks);
  const peak = Math.max(...props.data.map((datum) => datum.value));
  return (
    <ChartFrame {...props}>
      <div aria-hidden className="grid grid-cols-[3.25rem_1fr] pt-5 text-sm">
        <div className="relative h-52 text-muted">
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-3 translate-y-1/2 tabular-nums" style={{ bottom: `${(tick / top) * 100}%` }}>
              {formatTick(tick)}
            </span>
          ))}
        </div>
        <div className="relative h-52">
          {ticks.map((tick) => (
            <span key={tick} className="absolute inset-x-0 h-px bg-line" style={{ bottom: `${(tick / top) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex">
            {props.data.map((datum) => (
              <div key={datum.label} className="group relative flex h-full flex-1 items-end justify-center">
                <div className="relative w-6 rounded-t bg-series transition-opacity group-hover:opacity-80" style={{ height: `${(datum.value / top) * 100}%` }}>
                  {datum.value === peak && (
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 pb-1 font-semibold group-hover:opacity-0">
                      {formatTick(datum.value)}
                    </span>
                  )}
                  <Tip value={props.format(datum.value)} label={datum.label} className="bottom-full left-1/2 mb-1 -translate-x-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <span />
        <div className="mt-2 flex text-muted">
          {props.data.map((datum) => <span key={datum.label} className="flex-1 text-center">{datum.label}</span>)}
        </div>
      </div>
    </ChartFrame>
  );
}
