export const DISASTER_TYPES = [
  'Hurricane/Typhoon', 'Earthquake', 'Flood', 'Wildfire', 'Tornado', 'Drought', 'Landslide', 'Tsunami',
  'Volcanic Eruption', 'Cyclone', 'Blizzard/Ice Storm', 'Hailstorm', 'Mudslide', 'Avalanche', 'Other',
];

export const NEEDS = [
  'Emergency Shelter', 'Food & Water', 'Medical Care', 'Clothing', 'Transportation', 'Communication',
  'Temporary Housing', 'Utilities Restoration', 'Pet Care', 'Psychological Support', 'Legal Aid',
  'Financial Assistance',
];

export const URGENCIES = ['critical', 'high', 'medium', 'low'] as const;
export type Urgency = (typeof URGENCIES)[number];

export const URGENCY_LABEL: Record<Urgency, string> = {
  critical: 'Critical (life-threatening)',
  high: 'High (urgent need)',
  medium: 'Medium (important)',
  low: 'Low (can wait)',
};

export interface RequestDraft {
  fullName: string;
  email: string;
  phone: string;
  nationalId: string;
  country: string;
  state: string;
  city: string;
  address: string;
  disasterType: string;
  disasterDate: string;
  peopleAffected: string;
  description: string;
  needs: string[];
  requestedAmount: string;
  urgency: Urgency | '';
  additionalInfo: string;
  idProof: File[];
  damagePhotos: File[];
  officialReports: File[];
}

export const EMPTY_REQUEST: RequestDraft = {
  fullName: '', email: '', phone: '', nationalId: '',
  country: '', state: '', city: '', address: '',
  disasterType: '', disasterDate: '', peopleAffected: '', description: '',
  needs: [], requestedAmount: '', urgency: '', additionalInfo: '',
  idProof: [], damagePhotos: [], officialReports: [],
};

export type RequestStatus = 'pending' | 'approved' | 'completed';

/** What is kept after submitting. Leaves out the ID number and the documents on purpose. */
export interface ReliefRequest {
  id: string;
  summary: string;
  location: string;
  needs: string[];
  requestedAmount: number;
  urgency: Urgency;
  status: RequestStatus;
  documentCount: number;
  createdAt: string;
}

export interface AidPayment {
  id: string;
  label: string;
  amount: number;
  createdAt: string;
}

export type DraftErrors = Partial<Record<keyof RequestDraft, string>>;

export const REQUEST_STEPS = ['About you', 'Location', 'The disaster', 'What you need', 'Documents'] as const;

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export function validateRequestStep(step: number, draft: RequestDraft, today = new Date()): DraftErrors {
  const errors: DraftErrors = {};
  const require = (field: keyof RequestDraft, message: string) => {
    if (String(draft[field]).trim() === '') errors[field] = message;
  };

  switch (step) {
    case 0:
      require('fullName', 'Enter your full name.');
      if (!isEmail(draft.email)) errors.email = 'Enter an email address, like name@example.org.';
      if (draft.phone.replace(/\D/g, '').length < 7) errors.phone = 'Enter a phone number with at least 7 digits.';
      require('nationalId', 'Enter your national ID or passport number.');
      break;
    case 1:
      require('country', 'Enter your country.');
      require('state', 'Enter your state or province.');
      require('city', 'Enter your city.');
      require('address', 'Enter your full address.');
      break;
    case 2:
      require('disasterType', 'Choose the type of disaster.');
      if (!draft.disasterDate) errors.disasterDate = 'Enter the date it happened.';
      else if (Date.parse(draft.disasterDate) > today.getTime()) errors.disasterDate = 'Enter a date that is not in the future.';
      if (draft.peopleAffected !== '' && !(Number(draft.peopleAffected) >= 1)) errors.peopleAffected = 'Enter 1 or more, or leave this blank.';
      require('description', 'Describe what happened.');
      break;
    case 3:
      if (draft.needs.length === 0) errors.needs = 'Choose at least one need.';
      if (!(Number(draft.requestedAmount) >= 1)) errors.requestedAmount = 'Enter the amount you need in US dollars.';
      require('urgency', 'Choose how urgent this is.');
      break;
    case 4:
      if (draft.idProof.length === 0) errors.idProof = 'Add a photo or PDF of your ID.';
      if (draft.damagePhotos.length === 0) errors.damagePhotos = 'Add at least one photo of the affected area.';
      break;
  }
  return errors;
}

export type UploadKind = 'idProof' | 'damagePhotos' | 'officialReports';

interface UploadRule {
  accept: string;
  describe: string;
  multiple: boolean;
  allows: (type: string) => boolean;
}

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

const isImage = (type: string) => type.startsWith('image/');

export const UPLOAD_RULES: Record<UploadKind, UploadRule> = {
  idProof: {
    accept: 'image/*,.pdf',
    describe: 'an image or PDF',
    multiple: false,
    allows: (type) => isImage(type) || type === 'application/pdf',
  },
  damagePhotos: { accept: 'image/*', describe: 'an image', multiple: true, allows: isImage },
  officialReports: {
    accept: '.pdf,image/*,.doc,.docx',
    describe: 'an image, PDF or Word document',
    multiple: true,
    allows: (type) =>
      isImage(type) || type === 'application/pdf' || type === 'application/msword' || type.includes('document'),
  },
};

export function checkFiles(kind: UploadKind, files: File[]): { accepted: File[]; error?: string } {
  const rule = UPLOAD_RULES[kind];
  const accepted: File[] = [];
  const problems: string[] = [];
  for (const file of files) {
    if (!rule.allows(file.type)) problems.push(`${file.name} is not ${rule.describe}.`);
    else if (file.size > MAX_FILE_BYTES) problems.push(`${file.name} is larger than 10 MB.`);
    else accepted.push(file);
  }
  return { accepted, error: problems.join(' ') || undefined };
}
