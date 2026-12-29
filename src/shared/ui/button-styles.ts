import { clsx } from 'clsx';

export type ButtonVariant = 'primary' | 'donate' | 'secondary' | 'quiet' | 'on-tarp';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-brand-on hover:bg-brand-hover',
  /** Reserved for giving and for emergencies. */
  donate: 'bg-flare text-flare-on hover:bg-flare-hover',
  secondary: 'border border-line-strong bg-surface text-ink hover:border-brand hover:text-brand',
  quiet: 'text-brand hover:bg-brand-soft',
  'on-tarp': 'border border-tarp-muted text-tarp-on hover:bg-tarp-on/10',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-11 px-4 text-base',
  lg: 'min-h-12 px-6 text-lg',
};

export const buttonStyles = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) =>
  clsx(
    'inline-flex items-center justify-center gap-2 rounded-control text-center font-semibold leading-tight transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-60',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
