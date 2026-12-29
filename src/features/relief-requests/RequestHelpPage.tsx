import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertTriangle, Check, CheckCircle2 } from 'lucide-react';
import { clsx } from 'clsx';
import { EMPTY_REQUEST, REQUEST_STEPS, validateRequestStep, type ReliefRequest } from '@/domain/relief-request';
import { useSession } from '@/features/auth/SessionProvider';
import { useRepositories } from '@/services/RepositoriesProvider';
import { useForm } from '@/shared/hooks/useForm';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { FieldError } from '@/shared/ui/Field';
import { Card, Notice, PageHeader } from '@/shared/ui/layout';
import { useSubmitRequest } from './queries';
import { StepFields } from './steps';

const LAST_STEP = REQUEST_STEPS.length - 1;

function StepTrail({ step }: { step: number }) {
  return (
    <ol aria-label="Progress" className="grid grid-cols-5 gap-2">
      {REQUEST_STEPS.map((title, index) => (
        <li key={title} aria-current={index === step ? 'step' : undefined}>
          <span className={clsx('block h-1.5 rounded-sm', index <= step ? 'bg-brand' : 'bg-line')} />
          <span className={clsx('mt-2 hidden items-center gap-1 text-sm sm:flex', index === step ? 'font-semibold' : 'text-muted')}>
            {index < step && <Check aria-hidden className="h-4 w-4 text-ok" />}
            {title}
            {index < step && <span className="sr-only"> (done)</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Submitted({ request, onAnother }: { request: ReliefRequest; onAnother: () => void }) {
  const { account } = useSession();
  const { storage } = useRepositories();
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  return (
    <Card className="p-6 sm:p-8">
      <CheckCircle2 aria-hidden className="h-9 w-9 text-ok" />
      <h2 ref={headingRef} tabIndex={-1} className="mt-3 text-3xl outline-none">Request submitted</h2>
      <p className="mt-2 text-lg">Your reference is <strong>{request.id}</strong>.</p>
      <p className="mt-2 text-muted">
        On a live service the team would review it within 24 hours. This is a demo, so nobody will. It was saved {storage === 'browser' ? 'only in this browser' : 'on the server'}, without your ID number or documents.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        {account?.role === 'recipient' && <ButtonLink to="/dashboard">See it on your dashboard</ButtonLink>}
        <Button variant="secondary" onClick={onAnother}>Start another request</Button>
      </div>
    </Card>
  );
}

export default function RequestHelpPage() {
  usePageTitle('Request help');
  const [step, setStep] = useState(0);
  const form = useForm(EMPTY_REQUEST, (draft) => validateRequestStep(step, draft));
  const submit = useSubmitRequest();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // After moving between steps, start reading from the new step's title.
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [step]);
  const goTo = (next: number) => {
    moved.current = true;
    setStep(next);
  };

  const advance = (event: FormEvent) => {
    event.preventDefault();
    if (submit.isPending || !form.check()) return;
    if (step < LAST_STEP) goTo(step + 1);
    else submit.mutate(form.values);
  };

  const restart = () => {
    submit.reset();
    form.reset();
    moved.current = false;
    setStep(0);
  };

  return (
    <>
      <PageHeader title="Request help" intro="If a disaster has affected you, tell us what happened and what you need. It takes about five minutes." />
      <div className="page max-w-3xl py-8">
        <div className="mb-6">
          <Notice tone="danger" icon={AlertTriangle} title="This is a demo. Nobody reads this form.">
            If you are in danger, call your local emergency number now. Please use made-up details, and don't upload real identity documents.
          </Notice>
        </div>
        {submit.data ? (
          <Submitted request={submit.data} onAnother={restart} />
        ) : (
          <Card className="p-5 sm:p-8">
            <StepTrail step={step} />
            <form ref={form.formRef} noValidate onSubmit={advance} className="mt-7">
              <h2 ref={headingRef} tabIndex={-1} className="text-3xl outline-none">{REQUEST_STEPS[step]}</h2>
              <p className="mb-6 mt-1 text-muted">Step {step + 1} of {REQUEST_STEPS.length}</p>
              <StepFields step={step} form={form} />
              <div role="alert" className="mt-4"><FieldError>{submit.error ? `${submit.error.message} Your answers are still here.` : undefined}</FieldError></div>
              <div className="mt-8 flex justify-between gap-3 border-t border-line pt-6">
                {step > 0 ? <Button variant="secondary" onClick={() => goTo(step - 1)} disabled={submit.isPending}>Back</Button> : <span />}
                <Button type="submit" busy={submit.isPending}>{step < LAST_STEP ? 'Continue' : submit.isPending ? 'Submitting' : 'Submit request'}</Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </>
  );
}
