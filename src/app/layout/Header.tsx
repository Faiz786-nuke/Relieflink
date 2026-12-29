import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, MessageCircle, Moon, ShoppingCart, Sun, X } from 'lucide-react';
import { clsx } from 'clsx';
import { useSession } from '@/features/auth/SessionProvider';
import { useDonation } from '@/features/donations/DonationProvider';
import { useChat } from '@/features/support/ChatProvider';
import { plural } from '@/shared/lib/format';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { useTheme } from '@/shared/ui/ThemeProvider';
import { AccountMenu } from './AccountMenu';
import { Logo } from './Logo';
import { HELP, NAVIGATION } from './navigation';

function IconButton({ label, onClick, className, children }: { label: string; onClick: () => void; className?: string; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={clsx('relative grid h-11 w-11 place-items-center rounded-control text-muted hover:bg-sunk hover:text-ink', className)}>
      {children}
    </button>
  );
}

const desktopLink = ({ isActive }: { isActive: boolean }) =>
  clsx('flex h-16 items-center border-b-[3px] border-t-[3px] border-t-transparent px-3 font-semibold', isActive ? 'border-b-brand text-brand' : 'border-b-transparent text-muted hover:text-ink');

const mobileLink = ({ isActive }: { isActive: boolean }) =>
  clsx('flex min-h-12 items-center rounded-control px-3 text-lg font-semibold', isActive ? 'bg-brand-soft text-brand' : 'hover:bg-sunk');

export function Header() {
  const { pathname } = useLocation();
  const { account, isLoading } = useSession();
  const { cart, openCart, openDonation } = useDonation();
  const { openChat } = useChat();
  const { isDark, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <header
      className="sticky top-0 z-30 border-b border-line bg-surface"
      onKeyDown={(event) => event.key === 'Escape' && setMenuOpen(false)}
    >
      <div className="page flex h-16 items-center gap-2">
        <Link to="/" aria-label="ReliefLink home" className="mr-auto rounded-sm xl:mr-6"><Logo /></Link>

        <nav aria-label="Main" className="mr-auto hidden xl:flex">
          {[...NAVIGATION, HELP].map((item) => <NavLink key={item.to} to={item.to} className={desktopLink}>{item.label}</NavLink>)}
        </nav>

        <IconButton label="Live chat" onClick={openChat} className="hidden sm:grid"><MessageCircle aria-hidden className="h-5 w-5" /></IconButton>
        <IconButton label={isDark ? 'Use light theme' : 'Use dark theme'} onClick={toggle} className="hidden sm:grid">
          {isDark ? <Sun aria-hidden className="h-5 w-5" /> : <Moon aria-hidden className="h-5 w-5" />}
        </IconButton>
        <IconButton label={`Donation cart, ${plural(cart.length, 'item')}`} onClick={openCart}>
          <ShoppingCart aria-hidden className="h-5 w-5" />
          {cart.length > 0 && <span aria-hidden className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-flare px-1 text-xs font-bold text-flare-on">{cart.length}</span>}
        </IconButton>

        {account ? <AccountMenu account={account} /> : !isLoading && (
          <ButtonLink to="/login" variant="quiet" size="sm" className="hidden min-h-11 sm:inline-flex">Sign in</ButtonLink>
        )}
        <Button variant="donate" size="sm" className="hidden min-h-11 px-4 sm:inline-flex" onClick={() => openDonation()}>Donate</Button>
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen(!menuOpen)}
          className="grid h-11 w-11 place-items-center rounded-control hover:bg-sunk xl:hidden"
        >
          {menuOpen ? <X aria-hidden className="h-6 w-6" /> : <Menu aria-hidden className="h-6 w-6" />}
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-surface shadow-panel xl:hidden">
          <nav aria-label="Main" className="page py-3">
            <NavLink to="/" end className={mobileLink}>Home</NavLink>
            {[...NAVIGATION, HELP].map((item) => <NavLink key={item.to} to={item.to} className={mobileLink}>{item.label}</NavLink>)}
          </nav>
          <div className="page grid grid-cols-2 gap-3 border-t border-line py-4 sm:hidden">
            <Button variant="secondary" onClick={() => { setMenuOpen(false); openChat(); }}><MessageCircle aria-hidden className="h-5 w-5" /> Live chat</Button>
            <Button variant="secondary" onClick={toggle}>{isDark ? <Sun aria-hidden className="h-5 w-5" /> : <Moon aria-hidden className="h-5 w-5" />} {isDark ? 'Light' : 'Dark'} theme</Button>
            {!account && <><ButtonLink variant="secondary" to="/login">Sign in</ButtonLink><ButtonLink variant="secondary" to="/register">Create account</ButtonLink></>}
            <Button variant="donate" className="col-span-2" onClick={() => { setMenuOpen(false); openDonation(); }}>Donate</Button>
          </div>
        </div>
      )}
    </header>
  );
}
