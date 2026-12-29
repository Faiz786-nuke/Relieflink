import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import type { Role } from '@/domain/account';
import { isEmail } from '@/domain/relief-request';
import { useRepositories } from '@/services/RepositoriesProvider';
import { Button } from '@/shared/ui/Button';
import { FieldError, PasswordField, TextField } from '@/shared/ui/Field';
import { useForm } from '@/shared/hooks/useForm';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { AuthLayout, RoleChoice } from './AuthLayout';
import { returnPath } from './return-path';
import { useSession } from './SessionProvider';

export default function LoginPage() {
  usePageTitle('Sign in');
  const { account, signIn, openSample } = useSession();
  const { storage } = useRepositories();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();
  const form = useForm({ email: '', password: '', role: 'donor' as Role }, (values) => ({
    email: isEmail(values.email) ? undefined : 'Enter an email address, like name@example.org.',
    password: values.password ? undefined : 'Enter your password.',
  }));

  const open = async (enter: () => Promise<void>) => {
    setBusy(true);
    setFailure(undefined);
    try {
      await enter();
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Sign in failed. Try again.');
      setBusy(false);
    }
  };
  const submit = form.handleSubmit((values) => open(() => signIn(values)));

  // Follows the session rather than the submit, so it also covers people already signed in.
  if (account) return <Navigate to={returnPath(location.state)} replace />;

  return (
    <AuthLayout
      title="Welcome back"
      intro={`Sign in to continue making a difference.${storage === 'browser' ? ' Any email and password opens a sample account.' : ''}`}
      footer={<>New here? <Link to="/register" state={location.state} className="link">Create an account</Link></>}
    >
      <form ref={form.formRef} noValidate onSubmit={submit} className="space-y-5">
        <RoleChoice value={form.values.role} onChange={(role) => form.set('role', role)} />
        <TextField label="Email address" type="email" autoComplete="email" {...form.bind('email')} />
        <PasswordField label="Password" autoComplete="current-password" {...form.bind('password')} />
        <div role="alert"><FieldError>{failure}</FieldError></div>
        <Button type="submit" busy={busy} className="w-full">{busy ? 'Signing in' : 'Sign in'}</Button>
      </form>
      <div className="mt-6 border-t border-line pt-5">
        <p className="mb-3 text-muted">Just looking around? A sample account comes with made-up history.</p>
        <Button variant="secondary" className="w-full" disabled={busy} onClick={() => void open(() => openSample(form.values.role))}>
          Open a sample {form.values.role === 'donor' ? 'donor' : 'aid recipient'} account
        </Button>
      </div>
    </AuthLayout>
  );
}
