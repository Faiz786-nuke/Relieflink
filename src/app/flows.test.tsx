import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp, signedInAs } from '@/test/render-app';

const image = (name: string) => new File(['x'], name, { type: 'image/png' });

describe('donating', () => {
  it('goes from a campaign to a recorded donation', async () => {
    const { user } = renderApp('/campaigns?q=kenya', await signedInAs('donor'));
    await user.click(await screen.findByRole('button', { name: 'Donate to Drought Emergency Relief' }));
    const dialog = await screen.findByRole('dialog', { name: 'Make a donation' });
    await user.click(within(dialog).getByRole('radio', { name: '$250' }));
    await user.click(within(dialog).getByRole('radio', { name: 'Monthly' }));
    await user.click(within(dialog).getByRole('checkbox', { name: /anonymous/ }));
    await user.click(within(dialog).getByRole('button', { name: 'Add to cart' }));

    expect(await screen.findByText('Monthly, anonymous')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continue to payment' }));

    await user.click(screen.getByRole('button', { name: 'Donate $250' }));
    expect(screen.getByText('Enter a valid card number.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fill in a test card' }));
    await user.click(screen.getByRole('button', { name: 'Donate $250' }));

    expect(await screen.findByRole('dialog', { name: 'Donation complete' })).toBeInTheDocument();
    expect(screen.getByText(/Tracking ID 0x/)).toBeInTheDocument();
    expect(screen.getByText('$112,550')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'See it on your dashboard' }));
    expect(await screen.findByText('$1,500')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Donation cart, 0 items' })).toBeInTheDocument();
    expect(JSON.stringify(localStorage)).not.toContain('4242 4242');
  });

  it('keeps the cart, lets items be removed, and needs a wallet for crypto', async () => {
    const { user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: 'Start helping today' }));
    await user.click(await screen.findByRole('button', { name: 'Add to cart' }));
    await user.click(screen.getByRole('button', { name: 'Add another donation' }));
    await user.click(screen.getByRole('button', { name: 'Add to cart' }));
    await user.click(screen.getAllByRole('button', { name: 'Remove $50 to General Relief Fund' })[0]!);
    await user.click(screen.getByRole('button', { name: 'Continue to payment' }));
    await user.click(screen.getByRole('radio', { name: 'Crypto wallet' }));
    await user.click(screen.getByRole('button', { name: 'Donate $50' }));
    expect(screen.getByText('Connect a wallet to continue.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Connect demo wallet' }));
    await user.click(screen.getByRole('button', { name: 'Donate $50' }));
    expect(await screen.findByRole('dialog', { name: 'Donation complete' })).toBeInTheDocument();
  });

  it('refuses an empty amount and keeps the cart if payment fails', async () => {
    const repositories = await signedInAs('donor');
    repositories.donations.checkout = () => Promise.reject(new Error('offline'));
    const { user } = renderApp('/', repositories);
    await user.click(await screen.findByRole('button', { name: 'Start helping today' }));
    const amount = await screen.findByLabelText('Or enter an amount in US dollars');
    await user.clear(amount);
    await user.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(screen.getByText('Enter an amount of at least $1.')).toBeInTheDocument();
    await user.type(amount, '75');
    await user.click(screen.getByRole('button', { name: 'Add to cart' }));
    await user.click(screen.getByRole('button', { name: 'Continue to payment' }));
    await user.click(screen.getByRole('button', { name: 'Fill in a test card' }));
    await user.click(screen.getByRole('button', { name: 'Donate $75' }));
    expect(await screen.findByText(/You won't pay twice/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Back to cart' }));
    expect(screen.getByRole('button', { name: 'Remove $75 to General Relief Fund' })).toBeInTheDocument();
  });
});

describe('requesting help', () => {
  it('walks through all five steps and shows up on the dashboard', async () => {
    const { user, router } = renderApp('/request-humanity', await signedInAs('recipient'));
    const next = () => user.click(screen.getByRole('button', { name: 'Continue' }));

    await screen.findByRole('heading', { name: 'About you' });
    await next();
    expect(screen.getByText('Enter your full name.')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText('Full name')).toHaveFocus());
    await user.type(screen.getByLabelText('Full name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Email address'), 'jane@example.org');
    await user.type(screen.getByLabelText('Phone number'), '5550100142');
    await user.type(screen.getByLabelText('National ID or passport number'), 'SECRET-ID-99');
    await next();

    await user.type(screen.getByLabelText('Country'), 'Nepal');
    await user.type(screen.getByLabelText('State or province'), 'Bagmati');
    await user.type(screen.getByLabelText('City'), 'Kathmandu');
    await user.type(screen.getByLabelText('Full address'), '1 Example Road');
    await next();

    await user.selectOptions(screen.getByLabelText('Type of disaster'), 'Landslide');
    fireEvent.change(screen.getByLabelText('Date it happened'), { target: { value: '2025-06-01' } });
    await user.type(screen.getByLabelText('What happened'), 'The road and two homes were lost.');
    await next();

    await user.click(screen.getByRole('checkbox', { name: 'Medical Care' }));
    await user.type(screen.getByLabelText('Amount needed in US dollars'), '700');
    await user.selectOptions(screen.getByLabelText('How urgent is this?'), 'high');
    await next();

    await user.click(screen.getByRole('button', { name: 'Submit request' }));
    expect(screen.getByText('Add a photo or PDF of your ID.')).toBeInTheDocument();
    await user.upload(screen.getByTestId('idProof'), image('id.png'));
    await user.upload(screen.getByTestId('damagePhotos'), [image('a.png'), image('b.png')]);
    await user.click(screen.getByRole('button', { name: 'Remove b.png' }));
    await user.click(screen.getByRole('button', { name: 'Submit request' }));

    expect(await screen.findByRole('heading', { name: 'Request submitted' })).toBeInTheDocument();
    expect(JSON.stringify(localStorage)).not.toContain('SECRET-ID-99');
    await user.click(screen.getByRole('link', { name: 'See it on your dashboard' }));
    expect(router.state.location.pathname).toBe('/dashboard');
    expect(await screen.findByText('Landslide: Medical Care')).toBeInTheDocument();
  });
});

describe('accounts', () => {
  it('returns to the requested page after signing in', async () => {
    const { user, router } = renderApp('/profile?tab=billing');
    await user.click(await screen.findByRole('radio', { name: 'I need assistance' }));
    await user.type(screen.getByLabelText('Email address'), 'sam@example.org');
    await user.type(screen.getByLabelText('Password'), 'anything');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('heading', { name: 'Payment methods' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?tab=billing');
    expect(JSON.stringify(localStorage)).not.toContain('anything');
  });

  it('checks registration, starts empty, and signs out', async () => {
    const { user, router } = renderApp('/register');
    await user.type(await screen.findByLabelText('Full name'), 'New Donor');
    await user.type(screen.getByLabelText('Email address'), 'new@example.org');
    await user.type(screen.getByLabelText('Password'), 'long-enough');
    await user.type(screen.getByLabelText('Confirm password'), 'different');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(screen.getByText('The passwords do not match.')).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Confirm password'));
    await user.type(screen.getByLabelText('Confirm password'), 'long-enough');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('No donations yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Account: New Donor' }));
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(router.state.location.pathname).toBe('/');
    expect((await screen.findAllByRole('link', { name: 'Sign in' })).length).toBeGreaterThan(0);
  });
});

describe('profile', () => {
  it('reverts on cancel and keeps saved changes', async () => {
    const { user, repositories } = renderApp('/profile', await signedInAs('donor'));
    await user.click(await screen.findByRole('button', { name: 'Edit profile' }));
    const occupation = () => screen.getByLabelText('Occupation');
    await user.clear(occupation());
    await user.type(occupation(), 'Nurse');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(occupation()).toHaveValue('Software Engineer');

    await user.click(screen.getByRole('button', { name: 'Edit profile' }));
    await user.clear(occupation());
    await user.type(occupation(), 'Nurse');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText('Changes saved.')).toBeInTheDocument();
    expect((await repositories.profiles.get('donor:jane.doe@example.org')).details.occupation).toBe('Nurse');
  });

  it('saves notification choices and removes cards', async () => {
    const { user } = renderApp('/profile?tab=notifications', await signedInAs('donor'));
    const sms = await screen.findByRole('switch', { name: 'SMS alerts' });
    expect(sms).not.toBeChecked();
    await user.click(sms);
    await waitFor(() => expect(sms).toBeChecked());
    await user.click(screen.getByRole('button', { name: 'Billing' }));
    await user.click(screen.getByRole('button', { name: 'Remove card ending 4242' }));
    expect(await screen.findByText('No cards saved.')).toBeInTheDocument();
  });
});

describe('dashboards', () => {
  it('cancels a repeating donation and downloads receipts', async () => {
    const { user } = renderApp('/dashboard', await signedInAs('donor'));
    expect(await screen.findByText('$1,250')).toBeInTheDocument();
    expect(await screen.findByText('#42')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel General Relief Fund' }));
    await user.click(screen.getByRole('button', { name: 'Cancel donation' }));
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Repeating donations' })).not.toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Tax receipts' }));
    await user.selectOptions(await screen.findByLabelText('Year'), '2024');
    expect(screen.getByText('$575')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Download 2024 report' }));
    expect(screen.getByText('2024 report downloaded.')).toBeInTheDocument();
    expect(URL.createObjectURL).toHaveBeenCalled();
  });

  it('adds an emergency aid request', async () => {
    const { user } = renderApp('/dashboard', await signedInAs('recipient'));
    expect(await screen.findByText('$2,840')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Request emergency aid' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Request emergency aid' }));
    expect(await screen.findByText(/Emergency aid: Emergency Shelter/)).toBeInTheDocument();
  });
});

describe('finding things', () => {
  it('filters campaigns into the URL and recovers from no results', async () => {
    const { user, router } = renderApp('/campaigns');
    expect(await screen.findByText('14 campaigns')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Disaster type'), 'flood');
    expect(screen.getByText('1 campaign')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?type=flood');
    await user.type(screen.getByLabelText('Search campaigns or locations'), 'zzz');
    await user.click(screen.getByRole('button', { name: 'Clear search and filters' }));
    expect(screen.getByText('14 campaigns')).toBeInTheDocument();
  });

  it('changes the leaderboard with the period', async () => {
    const { user } = renderApp('/leaderboard');
    expect(await screen.findByText('$89,240')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Period'), 'this-week');
    expect(screen.queryByText('$89,240')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Robert Lee' })).not.toBeInTheDocument();
  });

  it('opens live chat from the FAQ and answers', async () => {
    const { user } = renderApp('/contact');
    await user.click(await screen.findByRole('button', { name: 'View FAQ' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog.querySelectorAll('details')).toHaveLength(10);
    await user.click(within(dialog).getByRole('button', { name: 'Live chat' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.type(screen.getByLabelText('Your message'), 'Are gifts tax deductible?{Enter}');
    expect(await screen.findByText(/Not in this demo: no money moves/, {}, { timeout: 3000 })).toBeInTheDocument();
  });
});

it.each([
  ['/', /Connecting hearts/], ['/impact', 'Global impact'], ['/badges', 'Achievement badges'], ['/security', 'Security and trust'],
  ['/privacy-policy', 'Privacy policy'], ['/terms-of-service', 'Terms of service'], ['/nowhere', 'Page not found'],
])('renders %s', async (path, name) => {
  renderApp(path);
  expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument();
});
