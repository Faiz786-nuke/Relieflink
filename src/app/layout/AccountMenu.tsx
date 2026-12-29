import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, User } from 'lucide-react';
import { ROLE_LABEL, type Account } from '@/domain/account';
import { useSession } from '@/features/auth/SessionProvider';
import { Avatar } from '@/shared/ui/Avatar';

const itemStyles = 'flex min-h-11 w-full items-center gap-3 rounded-control px-3 font-medium hover:bg-sunk';

export function AccountMenu({ account }: { account: Account }) {
  const { signOut } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const leave = async () => {
    setOpen(false);
    navigate('/');
    await signOut();
  };

  return (
    <div ref={rootRef} className="relative">
      <button ref={triggerRef} type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-11 items-center gap-1.5 rounded-control px-1.5 hover:bg-sunk">
        <span className="sr-only">Account: {account.name}</span>
        <Avatar name={account.name} photo={account.photo} size="sm" />
        <ChevronDown aria-hidden className="hidden h-4 w-4 text-muted sm:block" />
      </button>
      {open && (
        <div className="animate-panel absolute right-0 top-full mt-2 w-64 rounded-card border border-line bg-surface p-2 shadow-panel">
          <div className="border-b border-line px-3 pb-3 pt-1">
            <p className="truncate font-semibold">{account.name}</p>
            <p className="truncate text-sm text-muted">{account.email}</p>
            <p className="text-sm text-muted">{ROLE_LABEL[account.role]}</p>
          </div>
          <ul className="pt-2">
            <li><Link to="/dashboard" onClick={() => setOpen(false)} className={itemStyles}><LayoutDashboard aria-hidden className="h-5 w-5 text-muted" /> Dashboard</Link></li>
            <li><Link to="/profile" onClick={() => setOpen(false)} className={itemStyles}><User aria-hidden className="h-5 w-5 text-muted" /> Profile</Link></li>
            <li><button type="button" onClick={() => void leave()} className={itemStyles}><LogOut aria-hidden className="h-5 w-5 text-muted" /> Sign out</button></li>
          </ul>
        </div>
      )}
    </div>
  );
}
