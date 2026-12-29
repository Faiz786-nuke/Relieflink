import { useRef, useState, type FormEvent } from 'react';

type Errors<T> = Partial<Record<keyof T, string>>;

/**
 * Form state with validation on submit. After a failed submit, the first field in
 * error takes focus and errors clear as they are fixed.
 */
export function useForm<T extends object>(initial: T, validate: (values: T) => Errors<T>) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors<T>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const set = <K extends keyof T>(field: K, value: T[K]) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (errors[field]) setErrors({ ...errors, [field]: validate(next)[field] });
  };

  /** Props for a text-like control. */
  const bind = <K extends keyof T & string>(field: K) => ({
    name: field,
    value: values[field] as string,
    error: errors[field],
    onChange: (event: { target: { value: string } }) => set(field, event.target.value as T[K]),
  });

  const check = (): boolean => {
    const found = validate(values);
    setErrors(found);
    const invalid = (Object.keys(found) as (keyof T)[]).filter((field) => found[field]);
    if (invalid.length === 0) return true;
    // Wait for the error text to render so it is announced with the field.
    requestAnimationFrame(() => {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    });
    return false;
  };

  const handleSubmit = (onValid: (values: T) => void) => (event: FormEvent) => {
    event.preventDefault();
    if (check()) onValid(values);
  };

  const reset = (next: T = initial) => {
    setValues(next);
    setErrors({});
  };

  return { values, errors, set, setErrors, bind, check, handleSubmit, reset, formRef };
}
