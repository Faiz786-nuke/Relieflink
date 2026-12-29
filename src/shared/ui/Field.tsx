import { useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { clsx } from 'clsx';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  /** Marks the field as optional in its label. Everything else is required. */
  optional?: boolean;
  className?: string;
}

interface ControlProps {
  id: string;
  'aria-invalid': boolean | undefined;
  'aria-describedby': string | undefined;
}

export function FieldError({ id, children }: { id?: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-danger">
      <AlertCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
      {children}
    </p>
  );
}

function Field({ label, hint, error, optional, className, children }: FieldProps & { children: (props: ControlProps) => ReactNode }) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {hint && <p id={`${id}-hint`} className="mt-0.5 text-sm text-muted">{hint}</p>}
      <div className="mt-1.5">
        {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': described || undefined })}
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function TextField({ label, hint, error, optional, className, ...input }: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>) {
  return (
    <Field {...{ label, hint, error, optional, className }}>
      {(control) => <input type="text" className="control" {...input} {...control} />}
    </Field>
  );
}

export function PasswordField({ label, hint, error, className, ...input }: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'type'>) {
  const [visible, setVisible] = useState(false);
  return (
    <Field {...{ label, hint, error, className }}>
      {(control) => (
        <div className="relative">
          <input type={visible ? 'text' : 'password'} className="control pr-12" {...input} {...control} />
          <button
            type="button"
            aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-control text-muted hover:text-ink"
          >
            {visible ? <EyeOff aria-hidden className="h-5 w-5" /> : <Eye aria-hidden className="h-5 w-5" />}
          </button>
        </div>
      )}
    </Field>
  );
}

export function SelectField({ label, hint, error, optional, className, children, ...select }: FieldProps & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'>) {
  return (
    <Field {...{ label, hint, error, optional, className }}>
      {(control) => <select className="control" {...select} {...control}>{children}</select>}
    </Field>
  );
}

export function TextAreaField({ label, hint, error, optional, className, ...textarea }: FieldProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'>) {
  return (
    <Field {...{ label, hint, error, optional, className }}>
      {(control) => <textarea rows={4} className="control" {...textarea} {...control} />}
    </Field>
  );
}

export function Checkbox({ label, className, ...input }: { label: ReactNode; className?: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>) {
  return (
    <label className={clsx('flex min-h-11 cursor-pointer items-center gap-3', className)}>
      <input type="checkbox" className="h-5 w-5 shrink-0 accent-[rgb(var(--brand))]" {...input} />
      <span>{label}</span>
    </label>
  );
}

interface SwitchProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Switch({ label, description, checked, onChange }: SwitchProps) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-6 py-4">
      <div>
        <p id={id} className="font-semibold">{label}</p>
        <p id={`${id}-about`} className="text-sm text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        aria-describedby={`${id}-about`}
        onClick={() => onChange(!checked)}
        className="-m-2 shrink-0 rounded-full p-2"
      >
        <span
          className={clsx(
            'flex h-7 w-12 items-center rounded-full border p-0.5 transition-colors',
            checked ? 'border-brand bg-brand' : 'border-line-strong bg-sunk',
          )}
        >
          <span className={clsx('h-5 w-5 rounded-full transition-transform', checked ? 'translate-x-5 bg-brand-on' : 'bg-line-strong')} />
        </span>
      </button>
    </div>
  );
}

interface ChoiceGroupProps<T extends string | number> {
  legend: string;
  options: readonly { value: T; label: ReactNode }[];
  value: T | undefined;
  onChange: (value: T) => void;
  columns: string;
}

/** A radio group drawn as tiles. Arrow keys move between options. */
export function ChoiceGroup<T extends string | number>({ legend, options, value, onChange, columns }: ChoiceGroupProps<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className={clsx('mt-2 grid gap-2', columns)}>
        {options.map((option) => (
          <label
            key={option.value}
            className={clsx(
              'flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control border px-3 py-2 text-center font-semibold transition-colors',
              'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-surface',
              option.value === value
                ? 'border-brand bg-brand-soft text-brand shadow-[inset_0_0_0_1px_rgb(var(--brand))]'
                : 'border-line-strong bg-surface hover:border-brand',
            )}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
