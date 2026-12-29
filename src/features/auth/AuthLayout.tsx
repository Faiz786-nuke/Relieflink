import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import type { Role } from '@/domain/account';
import { useRepositories } from '@/services/RepositoriesProvider';
import { Card, Notice } from '@/shared/ui/layout';
import { ChoiceGroup } from '@/shared/ui/Field';

export function AuthLayout({ title, intro, children, footer }: { title: string; intro: string; children: ReactNode; footer: ReactNode }) {
  const { storage } = useRepositories();
  return (
    <div className="page flex flex-col items-center py-12 sm:py-16">
      <div className="w-full max-w-md">
        <h1 className="text-4xl">{title}</h1>
        <p className="mt-2 text-muted">{intro}</p>
        <Card className="mt-6 p-5 sm:p-6">{children}</Card>
        <p className="mt-5 text-center">{footer}</p>
        <div className="mt-6">
          <Notice tone="brand" icon={Info} title="This is a demo">
            {storage === 'browser'
              ? "Accounts exist only in this browser. Your password is never saved, so don't use a real one."
              : "Nobody runs this as a live service yet. Choose a password you don't use anywhere else."}
          </Notice>
        </div>
      </div>
    </div>
  );
}

const ROLES: { value: Role; label: string }[] = [
  { value: 'donor', label: 'I want to help' },
  { value: 'recipient', label: 'I need assistance' },
];

export function RoleChoice({ value, onChange }: { value: Role; onChange: (role: Role) => void }) {
  return <ChoiceGroup legend="Why are you here?" options={ROLES} value={value} onChange={onChange} columns="grid-cols-2" />;
}
