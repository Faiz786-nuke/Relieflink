import { VISIBILITIES, type PrivacySettings, type Visibility } from '@/domain/profile';
import { SelectField, Switch } from '@/shared/ui/Field';
import { useSaveProfile } from '../queries';

const AUDIENCES = {
  profileVisibility: 'Who can see your profile',
  donationHistory: 'Who can see your donation history',
  contactInfo: 'Who can see your contact details',
} as const;

export function PrivacyTab({ privacy }: { privacy: PrivacySettings }) {
  const save = useSaveProfile();
  const update = (patch: Partial<PrivacySettings>) => save.mutate({ privacy: { ...privacy, ...patch } });
  return (
    <>
      <h2 className="text-2xl">Privacy</h2>
      <p className="text-muted">Changes save as you make them.</p>
      <div className="mt-6 max-w-md space-y-5">
        {(Object.keys(AUDIENCES) as (keyof typeof AUDIENCES)[]).map((key) => (
          <SelectField key={key} label={AUDIENCES[key]} value={privacy[key]} onChange={(event) => update({ [key]: event.target.value as Visibility })}>
            {Object.entries(VISIBILITIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </SelectField>
        ))}
      </div>
      <div className="mt-4 border-t border-line">
        <Switch label="Show activity status" description="Let others see when you're online" checked={privacy.activityStatus} onChange={(activityStatus) => update({ activityStatus })} />
      </div>
    </>
  );
}
