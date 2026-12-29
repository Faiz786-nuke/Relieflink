import { DISASTER_TYPES, NEEDS, URGENCIES, URGENCY_LABEL, type RequestDraft } from '@/domain/relief-request';
import type { useForm } from '@/shared/hooks/useForm';
import { Checkbox, FieldError, SelectField, TextAreaField, TextField } from '@/shared/ui/Field';
import { FileUpload } from './FileUpload';

type RequestForm = ReturnType<typeof useForm<RequestDraft>>;

export function StepFields({ step, form }: { step: number; form: RequestForm }) {
  const { bind, values, errors, set } = form;
  switch (step) {
    case 0:
      return (
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Full name" autoComplete="name" {...bind('fullName')} />
          <TextField label="Email address" type="email" autoComplete="email" {...bind('email')} />
          <TextField label="Phone number" type="tel" autoComplete="tel" {...bind('phone')} />
          <TextField label="National ID or passport number" hint="Use a made-up number. It is not saved." autoComplete="off" {...bind('nationalId')} />
        </div>
      );
    case 1:
      return (
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Country" autoComplete="country-name" {...bind('country')} />
          <TextField label="State or province" autoComplete="address-level1" {...bind('state')} />
          <TextField label="City" autoComplete="address-level2" {...bind('city')} />
          <TextField label="Full address" autoComplete="street-address" {...bind('address')} />
        </div>
      );
    case 2:
      return (
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField label="Type of disaster" {...bind('disasterType')}>
            <option value="">Select disaster type</option>
            {DISASTER_TYPES.map((type) => <option key={type}>{type}</option>)}
          </SelectField>
          <TextField label="Date it happened" type="date" {...bind('disasterDate')} />
          <TextField label="Number of people affected" optional inputMode="numeric" {...bind('peopleAffected')} />
          <TextAreaField className="sm:col-span-2" label="What happened" hint="Describe the disaster and how it has affected you" {...bind('description')} />
        </div>
      );
    case 3:
      return (
        <div className="grid gap-5 sm:grid-cols-2">
          <fieldset className="sm:col-span-2" aria-describedby="needs-error">
            <legend className="text-sm font-semibold">Immediate needs</legend>
            <p className="mt-0.5 text-sm text-muted">Choose all that apply</p>
            <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
              {NEEDS.map((need) => (
                <Checkbox
                  key={need}
                  label={need}
                  checked={values.needs.includes(need)}
                  aria-invalid={errors.needs ? true : undefined}
                  onChange={(event) => set('needs', event.target.checked ? [...values.needs, need] : values.needs.filter((item) => item !== need))}
                />
              ))}
            </div>
            <FieldError id="needs-error">{errors.needs}</FieldError>
          </fieldset>
          <TextField label="Amount needed in US dollars" inputMode="numeric" {...bind('requestedAmount')} />
          <SelectField label="How urgent is this?" {...bind('urgency')}>
            <option value="">Select urgency</option>
            {URGENCIES.map((urgency) => <option key={urgency} value={urgency}>{URGENCY_LABEL[urgency]}</option>)}
          </SelectField>
          <TextAreaField className="sm:col-span-2" label="Anything else we should know" optional {...bind('additionalInfo')} />
        </div>
      );
    default:
      return (
        <div className="space-y-4">
          <p className="text-muted">Clear, well-lit pictures are quickest to check. Files can be up to 10 MB each.</p>
          <FileUpload kind="idProof" label="ID proof" hint="A photo or PDF of your ID or passport" files={values.idProof} error={errors.idProof} onChange={(files) => set('idProof', files)} />
          <FileUpload kind="damagePhotos" label="Photos of the affected area" hint="At least one image" files={values.damagePhotos} error={errors.damagePhotos} onChange={(files) => set('damagePhotos', files)} />
          <FileUpload kind="officialReports" label="Official reports" optional hint="PDF, image or Word documents" files={values.officialReports} onChange={(files) => set('officialReports', files)} />
        </div>
      );
  }
}
