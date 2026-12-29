import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { donations, reliefRequests, sessions, users } from '../src/db/schema';
import { newPerson, startTestApp, visitor, type TestApp } from './harness';

let test: TestApp;
beforeAll(async () => { test = await startTestApp(); });
afterAll(() => test.close());

const refused = (status: number, message?: RegExp) => expect.objectContaining({ status, ...(message && { message: expect.stringMatching(message) }) });
const item = (id: string, amount = 25) => ({ id, campaignId: '1', campaignTitle: 'Ignored', amount, frequency: 'one-time' as const, anonymous: false });

describe('signing in', () => {
  it('registers, stays signed in, signs out and back in', async () => {
    const { api } = visitor(test);
    const person = newPerson();
    expect(await api.accounts.current()).toBeNull();
    const account = await api.accounts.register(person);
    expect(account).toMatchObject({ name: person.name, email: person.email, role: 'donor', sample: false });
    expect(await api.accounts.current()).toEqual(account);
    await api.accounts.signOut();
    expect(await api.accounts.current()).toBeNull();
    expect(await api.accounts.signIn({ ...person, email: person.email.toUpperCase() })).toEqual(account);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const { api } = visitor(test);
    const person = newPerson();
    await api.accounts.register(person);
    const wrong = await api.accounts.signIn({ ...person, password: 'not-it' }).catch((error: Error) => error);
    const unknown = await api.accounts.signIn({ ...person, email: 'nobody@example.org' }).catch((error: Error) => error);
    expect(wrong).toEqual(refused(401));
    expect(unknown).toEqual(wrong);
    await expect(api.accounts.signIn({ ...person, role: 'recipient' })).rejects.toEqual(refused(401));
  });

  it('allows an email once per role, even when two people race for it', async () => {
    const person = newPerson();
    const results = await Promise.allSettled([1, 2, 3].map(() => visitor(test).api.accounts.register(person)));
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    await expect(visitor(test).api.accounts.register({ ...person, email: person.email.toUpperCase() })).rejects.toEqual(refused(409, /already exists/));
    await visitor(test).api.accounts.register({ ...person, role: 'recipient' });
  });

  it('keeps passwords and session tokens out of the database', async () => {
    const { api, jar } = visitor(test);
    const person = newPerson();
    const { id } = await api.accounts.register(person);
    const [user] = await test.db.select().from(users).where(eq(users.id, id));
    const [session] = await test.db.select().from(sessions).where(eq(sessions.userId, id));
    expect(user!.passwordHash).toMatch(/^scrypt\$/);
    expect(JSON.stringify([user, session])).not.toContain(person.password);
    expect(JSON.stringify(session)).not.toContain([...jar.values()][0]);
  });

  it('ignores sessions that have expired', async () => {
    const { api } = visitor(test);
    const { id } = await api.accounts.register(newPerson());
    await test.db.update(sessions).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(sessions.userId, id));
    expect(await api.accounts.current()).toBeNull();
  });

  it('refuses short passwords and bad emails', async () => {
    const { api } = visitor(test);
    await expect(api.accounts.register({ ...newPerson(), password: 'short' })).rejects.toEqual(refused(400, /at least 8/));
    await expect(api.accounts.register({ ...newPerson(), email: 'nope' })).rejects.toEqual(refused(400, /email address/));
  });
});

describe('changing an account', () => {
  it('changes the password and signs out other devices', async () => {
    const person = newPerson();
    const [here, there] = [visitor(test), visitor(test)];
    await here.api.accounts.register(person);
    await there.api.accounts.signIn(person);
    await expect(here.api.accounts.changePassword('wrong', 'a-new-test-one')).rejects.toEqual(refused(403, /current password/));
    await here.api.accounts.changePassword(person.password, 'a-new-test-one');
    expect(await here.api.accounts.current()).not.toBeNull();
    expect(await there.api.accounts.current()).toBeNull();
    await expect(there.api.accounts.signIn(person)).rejects.toEqual(refused(401));
    await there.api.accounts.signIn({ ...person, password: 'a-new-test-one' });
  });

  it('updates the name and refuses an email someone else has', async () => {
    const taken = newPerson();
    await visitor(test).api.accounts.register(taken);
    const { api } = visitor(test);
    await api.accounts.register(newPerson());
    expect((await api.accounts.update({ name: 'New Name' })).name).toBe('New Name');
    await expect(api.accounts.update({ email: taken.email })).rejects.toEqual(refused(409));
    await expect(api.accounts.update({ photo: 'data:image/svg+xml;base64,AAAA' })).rejects.toEqual(refused(400, /JPG/));
  });

  it('deletes personal data and keeps the amounts', async () => {
    const { api } = visitor(test);
    const person = newPerson('recipient');
    const { id } = await api.accounts.register(person);
    const [given] = await api.donations.checkout(id, [item('delete-me-0000001')], 'card');
    await api.relief.requestEmergencyAid(id);
    await expect(api.accounts.remove('wrong')).rejects.toEqual(refused(403));
    await api.accounts.remove(person.password);

    expect(await api.accounts.current()).toBeNull();
    expect(await test.db.select().from(users).where(eq(users.id, id))).toEqual([]);
    expect(await test.db.select().from(reliefRequests).where(eq(reliefRequests.email, person.email))).toEqual([]);
    const [kept] = await test.db.select().from(donations).where(eq(donations.id, given!.id));
    expect(kept).toMatchObject({ userId: null, amountCents: 2500 });
  });
});

describe('sample accounts', () => {
  it('come with history and are private to each visitor', async () => {
    const [one, two] = [visitor(test), visitor(test)];
    const [first, second] = [await one.api.accounts.openSample('donor'), await two.api.accounts.openSample('donor')];
    expect(first.id).not.toBe(second.id);
    const mine = await one.api.donations.listFor(first.id);
    expect(mine.reduce((sum, donation) => sum + donation.amount, 0)).toBe(1250);
    expect((await one.api.profiles.get(first.id)).cards).toHaveLength(1);
    await expect(one.api.accounts.changePassword('x', 'a-new-test-one')).rejects.toEqual(refused(403, /sample account/));
    await one.api.accounts.remove('');
    expect(await two.api.donations.listFor(second.id)).toHaveLength(11);
  });

  it('can be turned off', async () => {
    const closed = await startTestApp({ env: { SAMPLE_DATA: 'false' } });
    await expect(visitor(closed).api.accounts.openSample('donor')).rejects.toEqual(refused(404));
    await closed.close();
  });
});
