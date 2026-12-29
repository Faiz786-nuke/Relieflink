import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Clock, HelpCircle, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { isEmail } from '@/domain/relief-request';
import { useRepositories } from '@/services/RepositoriesProvider';
import { useForm } from '@/shared/hooks/useForm';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Button } from '@/shared/ui/Button';
import { FieldError, TextAreaField, TextField } from '@/shared/ui/Field';
import { Card, PageHeader } from '@/shared/ui/layout';
import { useToast } from '@/shared/ui/ToastProvider';
import { useChat } from './ChatProvider';
import { CONTACT } from './contact-details';
import { FaqDialog } from './FaqDialog';

const CHANNELS = [
  { icon: Mail, title: 'Email', value: CONTACT.email, href: `mailto:${CONTACT.email}`, note: 'Support and general questions' },
  { icon: Phone, title: 'Phone', value: CONTACT.phone, href: `tel:${CONTACT.phone.replace(/\s/g, '')}`, note: 'Placeholder number' },
  { icon: MapPin, title: 'Office', value: CONTACT.address, note: 'Headquarters' },
  { icon: Clock, title: 'Hours', value: CONTACT.hours, note: 'Live chat replies at any time' },
];

const VALUES = [
  ['Transparency', 'Every donation is tracked on the ledger, for anyone to see.'],
  ['Efficiency', 'Automated systems keep response and distribution fast.'],
  ['Accountability', 'Regular audits and impact reports keep us honest stewards.'],
];

const ORGANIZATION = [['150+', 'Team members'], ['25+', 'Partner organizations'], ['98%', 'Transparency rating']];

function MessageForm() {
  const { support, storage } = useRepositories();
  const toast = useToast();
  const send = useMutation({ mutationFn: support.sendMessage });
  const form = useForm({ name: '', email: '', message: '' }, (values) => ({
    name: values.name.trim() ? undefined : 'Enter your full name.',
    email: isEmail(values.email) ? undefined : 'Enter an email address, like name@example.org.',
    message: values.message.trim() ? undefined : 'Write a message.',
  }));
  const submit = form.handleSubmit((values) =>
    send.mutate(values, {
      onSuccess: () => {
        form.reset();
        toast(storage === 'browser' ? 'Message sent. In this demo it goes no further than your browser.' : 'Message saved. This is a demo, so nobody is there to reply.');
      },
    }),
  );
  return (
    <Card className="scroll-mt-24 p-5 sm:p-6">
      <h2 id="message" className="scroll-mt-24 text-2xl">Send us a message</h2>
      <form ref={form.formRef} noValidate onSubmit={submit} className="mt-5 space-y-5">
        <TextField label="Full name" autoComplete="name" {...form.bind('name')} />
        <TextField label="Email address" type="email" autoComplete="email" {...form.bind('email')} />
        <TextAreaField label="Message" rows={6} {...form.bind('message')} />
        <div role="alert"><FieldError>{send.isError ? 'The message was not sent. Try again.' : undefined}</FieldError></div>
        <Button type="submit" busy={send.isPending} className="w-full sm:w-auto">{send.isPending ? 'Sending' : 'Send message'}</Button>
      </form>
    </Card>
  );
}

export default function ContactPage() {
  usePageTitle('Contact');
  const { openChat } = useChat();
  const [faqOpen, setFaqOpen] = useState(false);
  return (
    <>
      <PageHeader
        title="Get in touch"
        intro="Questions about the platform, a donation, or partnering with us? Start here."
        actions={
          <>
            <Button variant="secondary" onClick={() => setFaqOpen(true)}><HelpCircle aria-hidden className="h-5 w-5" /> View FAQ</Button>
            <Button onClick={openChat}><MessageCircle aria-hidden className="h-5 w-5" /> Live chat</Button>
          </>
        }
      />
      <div className="page py-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <section>
            <h2 className="text-2xl">Contact information</h2>
            <ul className="mt-5 space-y-6">
              {CHANNELS.map(({ icon: Icon, title, value, href, note }) => (
                <li key={title} className="flex gap-4">
                  <Icon aria-hidden className="mt-1 h-5 w-5 shrink-0 text-brand" />
                  <div>
                    <h3 className="font-sans text-sm font-semibold tracking-normal text-muted">{title}</h3>
                    {href ? <a href={href} className="link inline-block py-1">{value}</a> : <p className="font-medium">{value}</p>}
                    <p className="text-sm text-muted">{note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <MessageForm />
        </div>

        <section className="mt-16 grid gap-10 border-t border-line pt-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl">About ReliefLink</h2>
            <p className="mt-4 max-w-prose text-muted">
              ReliefLink set out in 2025 to make disaster relief transparent, efficient and accountable by connecting donors directly with the people affected.
            </p>
            <p className="mt-3 max-w-prose text-muted">
              When a crisis hits, technology should serve the greatest need. The platform's sample figures show more than $2.4 million in donations reaching over 45,000 people in more than 30 countries.
            </p>
            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              {ORGANIZATION.map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse"><dt className="text-sm text-muted">{label}</dt><dd className="text-3xl font-semibold">{value}</dd></div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="text-3xl">Core values</h2>
            <dl className="mt-4 divide-y divide-line">
              {VALUES.map(([title, text]) => (
                <div key={title} className="py-4 first:pt-0"><dt className="font-display text-xl font-semibold">{title}</dt><dd className="mt-1 text-muted">{text}</dd></div>
              ))}
            </dl>
          </div>
        </section>
      </div>
      <FaqDialog open={faqOpen} onClose={() => setFaqOpen(false)} />
    </>
  );
}
