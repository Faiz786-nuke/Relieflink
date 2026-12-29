import type { ImpactReport } from '@/domain/impact';
import { formatCurrency, formatNumber } from '@/shared/lib/format';

const TICKS = 12;

/** The relief fund drawn as a water tank, filled to the level raised. */
export function GrantTank({ fund }: { fund: ImpactReport['fund'] }) {
  const level = Math.min(100, (fund.raised / fund.goal) * 100);
  return (
    <figure aria-label="Grant tank" className="grid grid-cols-[1fr_auto] gap-x-3">
      <div className="mx-auto h-3 w-24 rounded-t bg-tarp-on" aria-hidden />
      <span />
      <div
        role="meter"
        aria-label="Grant tank level"
        aria-valuemin={0}
        aria-valuemax={fund.goal}
        aria-valuenow={fund.raised}
        aria-valuetext={`${formatCurrency(fund.raised)} of ${formatCurrency(fund.goal)}`}
        className="relative h-80 overflow-hidden rounded-t-3xl border-4 border-b-0 border-tarp-on bg-tarp-deep sm:h-[26rem]"
      >
        <div className="animate-tank absolute inset-x-0 bottom-0 bg-water" style={{ height: `${level}%` }}>
          <svg aria-hidden viewBox="0 0 400 14" preserveAspectRatio="none" className="absolute inset-x-0 bottom-full -mb-px h-3 w-full fill-water">
            <path d="M0 14V7c33-9 67-9 100 0s67 9 100 0 67-9 100 0 67 9 100 0v7z" />
          </svg>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-5 text-[#0A2A47] sm:p-7">
          <p className="font-semibold">Grant tank</p>
          <p className="font-display text-5xl font-bold tracking-tight sm:text-6xl">{formatCurrency(fund.raised)}</p>
          <p className="mt-1 text-balance">raised by {formatNumber(fund.donors)} donors, {Math.round(level)}% of the {formatCurrency(fund.goal)} goal</p>
        </div>
      </div>
      <div aria-hidden className="relative w-11 text-sm font-semibold text-tarp-muted">
        {Array.from({ length: TICKS + 1 }, (_, index) => {
          const major = index % 4 === 0;
          return (
            <span key={index} className="absolute left-0 flex translate-y-1/2 items-center gap-1.5" style={{ bottom: `${(index / TICKS) * 100}%` }}>
              <span className={major ? 'h-0.5 w-3 bg-tarp-on' : 'h-px w-1.5 bg-tarp-muted'} />
              {major && index > 0 && index < TICKS && `$${index / 4}M`}
            </span>
          );
        })}
      </div>
    </figure>
  );
}
