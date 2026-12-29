import type { ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { Link, type LinkProps } from 'react-router-dom';
import { buttonStyles, type ButtonSize, type ButtonVariant } from './button-styles';

interface Look {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & Look & { busy?: boolean };

/** While `busy` the button keeps focus and ignores presses. */
export function Button({ variant, size, busy = false, className, children, onClick, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      aria-disabled={busy || undefined}
      onClick={busy ? (event) => event.preventDefault() : onClick}
      className={buttonStyles(variant, size, className)}
      {...rest}
    >
      {busy && <Loader2 aria-hidden className="h-5 w-5 animate-spin" />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, className, ...rest }: LinkProps & Look) {
  return <Link className={buttonStyles(variant, size, className as string)} {...rest} />;
}
