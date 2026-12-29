import { describe, expect, it } from 'vitest';
import { LEADERS, SAMPLE_ENGAGEMENT, sampleAid, sampleDonations } from '@/sample/seed';
import { CAMPAIGNS } from '@/sample/campaigns';
import { FAQS } from '@/features/support/faqs';
import { nameFromEmail } from './account';
import { awardBadges, donorRecord, NO_ENGAGEMENT } from './badge';
import { filterCampaigns, percentFunded } from './campaign';
import { formatCardNumber, formatExpiry, TEST_CARD, validateCard } from './card';
import { summariseDonations, validateAmount } from './donation';
import { estimateRank, rankLeaders } from './leaderboard';
import { validatePasswordChange } from './profile';
import { checkFiles, EMPTY_REQUEST, MAX_FILE_BYTES, validateRequestStep } from './relief-request';
import { replyTo } from './support';

describe('campaigns', () => {
  const all = { search: '', hazard: 'all', sort: 'ending' } as const;

  it('searches titles and locations, ignoring case', () => {
    expect(filterCampaigns(CAMPAIGNS, { ...all, search: 'KENYA' }).map((c) => c.id)).toEqual(['6']);
    expect(filterCampaigns(CAMPAIGNS, { ...all, search: 'wildfire' }).map((c) => c.id)).toEqual(['3']);
  });
  it('filters by hazard and sorts', () => {
    expect(filterCampaigns(CAMPAIGNS, { ...all, hazard: 'earthquake' })).toEqual([]);
    expect(filterCampaigns(CAMPAIGNS, all)[0]?.daysLeft).toBe(11);
    expect(filterCampaigns(CAMPAIGNS, { ...all, sort: 'funded' })[0]?.id).toBe('3');
  });
  it('caps progress at 100%', () => {
    expect(percentFunded({ raised: 150, target: 100 })).toBe(100);
    expect(percentFunded({ raised: 1, target: 0 })).toBe(0);
  });
});

describe('donations', () => {
  it('keeps the sample donor consistent with the prototype', () => {
    expect(summariseDonations(sampleDonations())).toEqual({ total: 1250, campaigns: 8, livesReached: 127, last30Days: 475 });
  });
  it.each([[0], [-5], [NaN], [10.5], [100_001]])('rejects %s', (amount) => expect(validateAmount(amount)).toBeTruthy());
  it('accepts whole amounts', () => expect(validateAmount(1)).toBeUndefined());
});

describe('cards', () => {
  const now = new Date(2026, 11, 29);
  it('accepts the test card', () => expect(validateCard(TEST_CARD, now)).toEqual({}));
  it('is valid through the last day of its expiry month', () => {
    expect(validateCard({ ...TEST_CARD, expiry: '12/26' }, now).expiry).toBeUndefined();
    expect(validateCard({ ...TEST_CARD, expiry: '11/26' }, now).expiry).toBe('This card has expired.');
  });
  it('rejects bad numbers, dates and codes', () => {
    expect(Object.keys(validateCard({ number: '4242 4242 4242 4241', expiry: '13/30', cvv: '1' }, now))).toEqual(['number', 'expiry', 'cvv']);
  });
  it('formats as you type', () => {
    expect(formatCardNumber('42424242424')).toBe('4242 4242 424');
    expect(formatExpiry('1234')).toBe('12/34');
  });
});

describe('badges', () => {
  const countries = Object.fromEntries(CAMPAIGNS.map((c) => [c.id, c.country]));
  const earned = (record: Parameters<typeof awardBadges>[0]) => awardBadges(record).flatMap((g) => g.badges).filter((b) => b.earned).map((b) => b.id);

  it('awards from the record, so $1,250 earns the $1,000 badge', () => {
    expect(earned(donorRecord(sampleDonations(), countries, SAMPLE_ENGAGEMENT))).toEqual([
      'first-steps', 'generous-heart', 'major-contributor', 'philanthropist', 'campaign-supporter', 'team-player',
    ]);
  });
  it('awards nothing to a new donor', () => expect(earned(donorRecord([], countries, NO_ENGAGEMENT))).toEqual([]));
});

describe('leaderboard', () => {
  it('re-ranks for the period and drops people who gave nothing', () => {
    expect(rankLeaders(LEADERS, 'all-time')).toHaveLength(10);
    const month = rankLeaders(LEADERS, 'this-month');
    expect(month[0]).toMatchObject({ name: 'Anonymous donor', rank: 1, donated: 2100 });
    expect(month).toHaveLength(9);
  });
  it('places a donor', () => {
    expect(estimateRank(0, LEADERS)).toBeNull();
    expect(estimateRank(1250, LEADERS)).toBe(42);
    expect(estimateRank(20_000, LEADERS)).toBe(1);
  });
});

describe('relief requests', () => {
  it('requires each step to be complete', () => {
    expect([0, 1, 2, 3, 4].map((step) => Object.keys(validateRequestStep(step, EMPTY_REQUEST)).length)).toEqual([4, 4, 3, 3, 2]);
  });
  it('rejects a disaster in the future', () => {
    const draft = { ...EMPTY_REQUEST, disasterDate: '2030-01-01' };
    expect(validateRequestStep(2, draft, new Date('2026-12-29')).disasterDate).toMatch(/future/);
  });
  it('keeps good files and explains rejected ones', () => {
    const photo = new File(['x'], 'roof.jpg', { type: 'image/jpeg' });
    const text = new File(['x'], 'notes.txt', { type: 'text/plain' });
    const huge = new File(['x'], 'huge.png', { type: 'image/png' });
    Object.defineProperty(huge, 'size', { value: MAX_FILE_BYTES + 1 });
    const result = checkFiles('damagePhotos', [photo, text, huge]);
    expect(result.accepted).toEqual([photo]);
    expect(result.error).toBe('notes.txt is not an image. huge.png is larger than 10 MB.');
  });
});

it('matches the sample aid total to the prototype', () => {
  expect(sampleAid().reduce((sum, payment) => sum + payment.amount, 0)).toBe(2840);
});

it('names an account from its email', () => {
  expect(nameFromEmail('jane.doe42@example.org')).toBe('Jane Doe');
  expect(nameFromEmail('42@example.org')).toBe('Friend');
});

it('checks a password change', () => {
  expect(validatePasswordChange({ current: 'old', next: 'short', confirm: 'other' })).toHaveProperty('next');
  expect(validatePasswordChange({ current: 'old-pass', next: 'longenough', confirm: 'longenough' })).toEqual({});
});

describe('live chat', () => {
  it('answers from the FAQ', () => expect(replyTo('Can I pay with bitcoin?', FAQS, 0)).toMatch(/Crypto wallet/));
  it('sends emergencies to the emergency services', () => expect(replyTo('I am trapped', FAQS, 0)).toMatch(/emergency number/));
  it('has something to say otherwise', () => expect(replyTo('hello', FAQS, 7)).toBeTruthy());
});
