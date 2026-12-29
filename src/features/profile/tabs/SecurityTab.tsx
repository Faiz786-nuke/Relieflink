import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import type { Account } from '@/domain/account';
import { MIN_PASSWORD, validatePasswordChange } from '@/domain/profile';
import { useSession } from '@/features/auth/SessionProvider';
import { useRepositories } from '@/services/RepositoriesProvider';
import { useForm } from '@/shared/hooks/useForm';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { FieldError, PasswordField, Switch } from '@/shared/ui/Field';
import { useToast } from '@/shared/ui/ToastProvider';
import { useSaveProfile } from '../queries';

function PasswordForm() {
  const { accounts, storage } = useRepositories();
  const toast = useToast();
  const change = useMutation({ mutationFn: ({ current, next }: { current: string; next: string }) => accounts.changePassword(current, next) });
  const form = useForm({ current: '', next: '', confirm: '' }, validatePasswordChange);
  const submit = form.handleSubmit((values) =>
    change.mutate(values, {
      onSuccess: () => {
        form.reset();
        toast(
          storage === 'browser'
            ? 'Password checked. The demo accepts any password, so nothing was saved.'
            : 'Password updated. Your other devices are signed out.',
        );
      },
    }),
  );
  return (
    <form ref={form.formRef} noValidate onSubmit={submit} className="mt-5 max-w-md space-y-5">
      <h3 className="text-xl">Change password</h3>
      <PasswordField label="Current password" autoComplete="current-password" {...form.bind('current')} />
      <PasswordField label="New password" hint={`At least ${MIN_PASSWORD} characters`} autoComplete="new-password" {...form.bind('next')} />
      <PasswordField label="Confirm new password" autoComplete="new-password" {...form.bind('confirm')} />
      <div role="alert"><FieldError>{change.error?.message}</FieldError></div>
      <Button type="submit" busy={change.isPending}>Update password</Button>
    </form>
  );
}

function DeleteAccount({ needsPassword }: { needsPassword: boolean }) {
  const { removeAccount } = useSession();
  const [open, setOpen] = useState(false);
  const remove = useMutation({ mutationFn: removeAccount });
  const form = useForm({ password: '' }, ({ password }) => ({
    password: needsPassword && !password ? 'Enter your password.' : undefined,
  }));
  const submit = form.handleSubmit(({ password }) => remove.mutate(password));
  const close = () => {
    form.reset();
    remove.reset();
    setOpen(false);
  };
  return (
    <section className="mt-8 border-t border-line pt-6">
      <h3 className="text-xl">Delete account</h3>
      <p className="mb-4 mt-1 text-muted">Removes your profile, requests and saved cards. Donation amounts stay in campaign totals without your name.</p>
      <Button variant="secondary" onClick={() => setOpen(true)}>Delete account</Button>
      <Dialog open={open} onClose={close} title="Delete your account?">
        <p>This can't be undone. Download any receipts you need first.</p>
        <form ref={form.formRef} noValidate onSubmit={submit} className="mt-4 space-y-5">
          {needsPassword && <PasswordField label="Your password" autoComplete="current-password" {...form.bind('password')} />}
          <div role="alert"><FieldError>{remove.error?.message}</FieldError></div>
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={close}>Keep account</Button>
            <Button type="submit" busy={remove.isPending}>Delete account</Button>
          </div>
        </form>
      </Dialog>
    </section>
  );
}

export function SecurityTab({ account, twoFactor }: { account: Account; twoFactor: boolean }) {
  const save = useSaveProfile();
  const { storage } = useRepositories();
  const hasPassword = storage === 'server' && !account.sample;
  return (
    <>
      <h2 className="text-2xl">Security</h2>
      <PasswordForm />
      <div className="mt-8 border-t border-line">
        <Switch label="Two-factor authentication" description="Ask for a code as well as your password. Simulated in this demo." checked={twoFactor} onChange={(checked) => save.mutate({ twoFactor: checked })} />
      </div>
      <DeleteAccount needsPassword={hasPassword} />
    </>
  );
}
