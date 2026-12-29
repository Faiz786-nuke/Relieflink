import { Check, Eye, FileCheck2, Info, KeyRound, Link2, Lock, Server } from 'lucide-react';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { ButtonLink } from '@/shared/ui/Button';
import { Card, Notice, PageHeader } from '@/shared/ui/layout';

const MEASURES = [
  { icon: Link2, title: 'Blockchain security', text: 'Transactions are written to a ledger that cannot be altered, giving a complete public record.' },
  { icon: Lock, title: 'End-to-end encryption', text: 'Personal data is encrypted with AES-256, the standard used by banks and government agencies.' },
  { icon: KeyRound, title: 'Multi-factor authentication', text: 'Optional two-factor sign-in protects accounts against unauthorized access.' },
  { icon: Eye, title: 'Continuous monitoring', text: 'Round-the-clock monitoring and threat detection guard against attacks and fraud.' },
  { icon: Server, title: 'Secure infrastructure', text: 'Servers run in audited data centers with physical security and redundant systems.' },
  { icon: FileCheck2, title: 'Regular audits', text: 'Independent audits and penetration tests check that the systems hold up.' },
];

const FRAMEWORK = [
  { title: 'Data protection', points: ['Sensitive data encrypted at rest and in transit', 'PCI DSS payment processing', 'GDPR and CCPA data handling', 'Regular backups and disaster recovery'] },
  { title: 'Access controls', points: ['Role-based access control (RBAC)', 'Principle of least privilege', 'Regular access reviews and audits', 'Automated account lockout'] },
  { title: 'Blockchain security', points: ['Immutable transaction records', 'Cryptographic hash verification', 'Distributed ledger technology', 'Smart contract security audits'] },
  { title: 'Monitoring and response', points: ['Real-time threat detection', '24/7 security operations center', 'Incident response procedures', 'Automated security alerts'] },
];

const STANDARDS = [
  { title: 'Industry standards', points: ['SOC 2 Type II', 'ISO 27001', 'PCI DSS Level 1'] },
  { title: 'Privacy regulations', points: ['GDPR', 'CCPA', 'PIPEDA'] },
];

const Points = ({ points }: { points: string[] }) => (
  <ul className="mt-3 space-y-2">
    {points.map((point) => <li key={point} className="flex gap-2"><Check aria-hidden className="mt-1 h-4 w-4 shrink-0 text-brand" />{point}</li>)}
  </ul>
);

export default function SecurityPage() {
  usePageTitle('Security');
  return (
    <>
      <PageHeader title="Security and trust" intro="How a live ReliefLink would protect your data and donations." />
      <div className="page space-y-14 py-10">
        <Notice tone="brand" icon={Info} title="This page describes a design, not a running service">
          ReliefLink is a demo. It holds no certifications and none of these controls has been audited.
        </Notice>
        <section>
          <h2 className="text-3xl">Planned protections</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {MEASURES.map(({ icon: Icon, title, text }) => (
              <li key={title}><Icon aria-hidden className="h-6 w-6 text-brand" /><h3 className="mt-3 text-xl">{title}</h3><p className="mt-1 text-muted">{text}</p></li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-3xl">Security framework</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {FRAMEWORK.map((group) => <Card key={group.title} className="p-5 sm:p-6"><h3 className="text-xl">{group.title}</h3><Points points={group.points} /></Card>)}
          </div>
        </section>
        <section>
          <h2 className="text-3xl">Standards to meet before launch</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {STANDARDS.map((group) => <div key={group.title}><h3 className="text-xl">{group.title}</h3><Points points={group.points} /></div>)}
          </div>
        </section>
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-brand-soft p-6">
          <div><h2 className="text-2xl">Questions about security?</h2><p className="mt-1">Send a message and mention security.</p></div>
          <ButtonLink to="/contact#message">Contact the security team</ButtonLink>
        </section>
      </div>
    </>
  );
}
