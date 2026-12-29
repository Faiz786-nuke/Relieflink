import { useState, type FormEvent } from 'react';
import { Minus, Plus } from 'lucide-react';
import { FREQUENCIES, FREQUENCY_LABEL, PRESET_AMOUNTS, validateAmount, type CartItem, type Frequency } from '@/domain/donation';
import { useCampaigns } from '@/features/campaigns/queries';
import { percentFunded } from '@/domain/campaign';
import { formatCurrency } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button';
import { Checkbox, ChoiceGroup, TextField } from '@/shared/ui/Field';
import { Gauge } from '@/shared/ui/Gauge';
import type { DonationTarget } from '../DonationProvider';

export type Gift = Pick<CartItem, 'amount' | 'frequency' | 'anonymous'>;

const STEP = 10;

function Destination({ target }: { target?: DonationTarget }) {
  const campaign = useCampaigns().data?.find((item) => item.id === target?.id);
  if (!target) {
    return (
      <div className="rounded-control bg-canvas p-4">
        <h3 className="text-lg">General Relief Fund</h3>
        <p className="text-sm text-muted">Goes to the most urgent disaster relief needs worldwide.</p>
      </div>
    );
  }
  return (
    <div className="rounded-control bg-canvas p-4">
      <h3 className="text-lg">{target.title}</h3>
      {campaign && (
        <>
          <Gauge className="mt-2" percent={percentFunded(campaign)} label={`${campaign.title} funded`} />
          <p className="mt-1.5 text-sm text-muted">
            {formatCurrency(campaign.raised)} raised of {formatCurrency(campaign.target)}
          </p>
        </>
      )}
    </div>
  );
}

export function AmountStep({ target, onAdd }: { target?: DonationTarget; onAdd: (gift: Gift) => void }) {
  const [amount, setAmount] = useState('50');
  const [frequency, setFrequency] = useState<Frequency>('one-time');
  const [anonymous, setAnonymous] = useState(false);
  const [error, setError] = useState<string>();
  const value = Number(amount);

  const change = (next: string) => {
    setAmount(next);
    setError(undefined);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const problem = validateAmount(amount.trim() === '' ? NaN : value);
    setError(problem);
    if (!problem) onAdd({ amount: value, frequency, anonymous });
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      <Destination target={target} />

      <div>
        <ChoiceGroup
          legend="Amount"
          columns="grid-cols-3"
          options={PRESET_AMOUNTS.map((preset) => ({ value: preset, label: formatCurrency(preset) }))}
          value={value}
          onChange={(preset) => change(String(preset))}
        />
        <div className="mt-3 flex items-end gap-2">
          <Button variant="secondary" aria-label={`Decrease by $${STEP}`} onClick={() => change(String(Math.max(1, (value || 0) - STEP)))} className="mb-px w-12">
            <Minus aria-hidden className="h-5 w-5" />
          </Button>
          <TextField className="flex-1" label="Or enter an amount in US dollars" inputMode="numeric" value={amount} onChange={(event) => change(event.target.value)} />
          <Button variant="secondary" aria-label={`Increase by $${STEP}`} onClick={() => change(String((value || 0) + STEP))} className="mb-px w-12">
            <Plus aria-hidden className="h-5 w-5" />
          </Button>
        </div>
        <p role="alert" className="mt-1.5 text-sm font-medium text-danger empty:hidden">{error}</p>
      </div>

      <ChoiceGroup
        legend="How often"
        columns="grid-cols-2"
        options={FREQUENCIES.map((item) => ({ value: item, label: FREQUENCY_LABEL[item] }))}
        value={frequency}
        onChange={setFrequency}
      />

      <Checkbox label="Make this donation anonymous" checked={anonymous} onChange={(event) => setAnonymous(event.target.checked)} />

      <Button type="submit" variant="donate" size="lg" className="w-full">Add to cart</Button>
    </form>
  );
}
