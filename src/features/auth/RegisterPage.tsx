import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import type { Role } from '@/domain/account';
import { MIN_PASSWORD } from '@/domain/profile';
import { isEmail } from '@/domain/relief-request';
import { Button } from '@/shared/ui/Button';
import { FieldError, PasswordField, TextField } from '@/shared/ui/Field';
import { useForm } from '@/shared/hooks/useForm';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { AuthLayout, RoleChoice } from './AuthLayout';
import { returnPath } from './return-path';
import { useSession } from './SessionProvider';

export default function RegisterPage() {
  usePageTitle('Create an account');
  const { account, register } = useSession();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();
  const form = useForm({ name: '', email: '', password: '', confirm: '', role: 'donor' as Role }, (values) => ({
    name: values.name.trim() ? undefined : 'Enter your full name.',
    email: isEmail(values.email) ? undefined : 'Enter an email address, like name@example.org.',
    password: values.password.length >= MIN_PASSWORD ? undefined : `Use at least ${MIN_PASSWORD} characters.`,
    confirm: values.confirm === values.password ? undefined : 'The passwords do not match.',
  }));

  const submit = form.handleSubmit(async ({ name, email, password, role }) => {
    setBusy(true);
    setFailure(undefined);
    try {
      await register({ name, email, password, role });
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'The account was not created. Try again.');
      setBusy(false);
    }
  });

  // Follows the session rather than the submit, so it also covers people already signed in.
  if (account) return <Navigate to={returnPath(location.state)} replace />;

  return (
    <AuthLayout
      title="Create an account"
      intro="Your account starts empty and fills with what you do here."
      footer={<>Already have an account? <Link to="/login" state={location.state} className="link">Sign in</Link></>}
    >
      <form ref={form.formRef} noValidate onSubmit={submit} className="space-y-5">
        <RoleChoice value={form.values.role} onChange={(role) => form.set('role', role)} />
        <TextField label="Full name" autoComplete="name" {...form.bind('name')} />
        <TextField label="Email address" type="email" autoComplete="email" {...form.bind('email')} />
        <PasswordField label="Password" hint={`At least ${MIN_PASSWORD} characters`} autoComplete="new-password" {...form.bind('password')} />
        <PasswordField label="Confirm password" autoComplete="new-password" {...form.bind('confirm')} />
        <div role="alert"><FieldError>{failure}</FieldError></div>
        <Button type="submit" busy={busy} className="w-full">{busy ? 'Creating account' : 'Create account'}</Button>
      </form>
    </AuthLayout>
  );
}
