import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { clsx } from 'clsx';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  size?: 'md' | 'lg';
  footer?: ReactNode;
  children: ReactNode;
}

/** Built on the native element, which supplies focus trapping, Escape and stacking. */
export function Dialog({ open, onClose, title, size = 'md', footer, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const opener = document.activeElement;
    dialog.showModal();
    headingRef.current?.focus();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [open]);

  // A new title means a new step: move there so it is read out.
  useEffect(() => {
    if (open) headingRef.current?.focus();
  }, [title, open]);

  if (!open) return null;
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className={clsx(
        'animate-panel m-auto max-h-[min(92dvh,56rem)] w-[calc(100%-1.5rem)] overflow-hidden rounded-card bg-surface p-0 text-ink shadow-panel',
        size === 'lg' ? 'max-w-2xl' : 'max-w-lg',
      )}
    >
      <div className="flex max-h-[min(92dvh,56rem)] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line py-3 pl-5 pr-3 sm:pl-6">
          <h2 id={titleId} ref={headingRef} tabIndex={-1} className="text-2xl outline-none">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-control text-muted hover:bg-sunk hover:text-ink">
            <X aria-hidden className="h-5 w-5" />
          </button>
        </header>
        {/* Focusable so long content can be scrolled from the keyboard. */}
        <div tabIndex={0} className="overflow-y-auto px-5 py-5 sm:px-6 focus-visible:ring-inset focus-visible:ring-offset-0">{children}</div>
        {footer && <footer className="border-t border-line bg-canvas px-5 py-4 sm:px-6">{footer}</footer>}
      </div>
    </dialog>
  );
}
