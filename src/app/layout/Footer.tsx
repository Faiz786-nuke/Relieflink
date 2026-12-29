import { Link } from 'react-router-dom';
import { CONTACT } from '@/features/support/contact-details';
import { Logo } from './Logo';
import { HELP, NAVIGATION } from './navigation';

const LEGAL = [
  { label: 'Privacy policy', to: '/privacy-policy' },
  { label: 'Terms of service', to: '/terms-of-service' },
  { label: 'Security', to: '/security' },
];

const linkStyles = 'inline-block rounded-sm py-1 text-muted hover:text-brand hover:underline';

const Links = ({ title, links }: { title: string; links: typeof LEGAL }) => (
  <nav aria-label={title}>
    <h2 className="font-sans text-base font-semibold tracking-normal">{title}</h2>
    <ul className="mt-2">{links.map((link) => <li key={link.to}><Link to={link.to} className={linkStyles}>{link.label}</Link></li>)}</ul>
  </nav>
);

export function Footer() {
  return (
    <footer className="mt-12 border-t border-line bg-surface">
      <div className="page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.3fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-muted">Connecting hearts to heal communities, with donations you can follow to the people who need them.</p>
        </div>
        <Links title="Explore" links={[...NAVIGATION, HELP]} />
        <Links title="Legal" links={LEGAL} />
        <div>
          <h2 className="font-sans text-base font-semibold tracking-normal">Contact</h2>
          <address className="mt-2 space-y-1 not-italic text-muted">
            <a href={`mailto:${CONTACT.email}`} className={linkStyles}>{CONTACT.email}</a>
            <p>{CONTACT.phone}</p>
            <p>{CONTACT.address}</p>
          </address>
        </div>
      </div>
      <p className="page border-t border-line py-5 text-sm text-muted">© 2025 ReliefLink. Built with love, scaled with technology, focused on relief.</p>
    </footer>
  );
}
