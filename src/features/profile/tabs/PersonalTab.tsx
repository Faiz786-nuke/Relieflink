import { useState } from 'react';
import type { Account } from '@/domain/account';
import type { PersonalDetails } from '@/domain/profile';
import { isEmail } from '@/domain/relief-request';
import { useSession } from '@/features/auth/SessionProvider';
import { useForm } from '@/shared/hooks/useForm';
import { Button } from '@/shared/ui/Button';
import { TextAreaField, TextField } from '@/shared/ui/Field';
import { useToast } from '@/shared/ui/ToastProvider';
import { useSaveProfile } from '../queries';

export function PersonalTab({ account, details }: { account: Account; details: PersonalDetails }) {
  const { updateAccount } = useSession();
  const save = useSaveProfile();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const saved = { name: account.name, email: account.email, ...details };
  const form = useForm(saved, (values) => ({
    name: values.name.trim() ? undefined : 'Enter your full name.',
    email: isEmail(values.email) ? undefined : 'Enter an email address, like name@example.org.',
  }));

  const submit = form.handleSubmit(async ({ name, email, ...rest }) => {
    try {
      await updateAccount({ name: name.trim(), email: email.trim() });
      await save.mutateAsync({ details: rest });
      setEditing(false);
      toast('Changes saved.');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Your changes were not saved. Try again.');
    }
  });

  const cancel = () => {
    form.reset(saved);
    setEditing(false);
  };

  const field = (name: Parameters<typeof form.bind>[0]) => ({ ...form.bind(name), disabled: !editing });
  return (
    <form ref={form.formRef} noValidate onSubmit={submit}>
      <div className="mb-6 flex min-h-11 flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Personal info</h2>
        {editing ? (
          <div className="flex gap-3">
            <Button key="cancel" variant="secondary" onClick={cancel}>Cancel</Button>
            <Button key="save" type="submit" busy={save.isPending}>Save changes</Button>
          </div>
        ) : (
          <Button key="edit" variant="secondary" onClick={() => { form.reset(saved); setEditing(true); }}>Edit profile</Button>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Full name" autoComplete="name" {...field('name')} />
        <TextField label="Email address" type="email" autoComplete="email" {...field('email')} />
        <TextField label="Phone number" type="tel" autoComplete="tel" {...field('phone')} />
        <TextField label="Date of birth" type="date" autoComplete="bday" {...field('dateOfBirth')} />
        <TextField label="Occupation" autoComplete="organization-title" {...field('occupation')} />
        <TextField label="Organization" autoComplete="organization" {...field('organization')} />
        <TextField className="sm:col-span-2" label="Address" autoComplete="street-address" {...field('address')} />
        <TextAreaField className="sm:col-span-2" label="Bio" {...field('bio')} />
        <TextField className="sm:col-span-2" label="Emergency contact" {...field('emergencyContact')} />
      </div>
    </form>
  );
}
