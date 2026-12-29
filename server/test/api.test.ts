import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { EMPTY_REQUEST, type RequestDraft } from '@/domain/relief-request';
import { createBrowserRepositories } from '@/services/browser/browser-repositories';
import type { Repositories } from '@/services/repositories';
import { loadConfig } from '../src/config';
import { campaigns, reliefRequests, sessions, supportMessages, users } from '../src/db/schema';
import { loadSampleData } from '../src/db/sample-data';
import { runMaintenance } from '../src/maintenance';
import { newPerson, startTestApp, visitor, type TestApp } from './harness';

let test: TestApp;
beforeAll(async () => { test = await startTestApp(); });
afterAll(() => test.close());

const file = (name: string) => new File(['x'], name, { type: 'image/png' });
const draft: RequestDraft = {
  ...EMPTY_REQUEST, fullName: 'Jane Doe', email: 'jane@example.org', phone: '5550100142', nationalId: 'SECRET-ID-99',
  country: 'Nepal', state: 'Bagmati', city: 'Kathmandu', address: '1 Example Road', disasterType: 'Landslide', disasterDate: '2025-06-01',
  description: 'The road was lost.', needs: ['Medical Care'], requestedAmount: '700', urgency: 'high',
  idProof: [file('id.png')], damagePhotos: [file('a.png'), file('b.png')],
};

/** The browser version and the server have to behave the same to the screens. */
describe.each<[string, () => Repositories]>([
  ['server', () => visitor(test).api],
  ['browser', () => {
    const data = new Map<string, string>();
    return createBrowserRepositories({
      read: <T,>(key: string, fallback: T) => (data.has(key) ? (JSON.parse(data.get(key)!) as T) : fallback),
      write: (key, value) => void data.set(key, JSON.stringify(value)),
      remove: (key) => void data.delete(key),
    }, 0);
  }],
])('repository contract: %s', (_name, create) => {
  it('serves the public pages', async () => {
    const api = create();
    const list = await api.campaigns.list();
    expect(list).toHaveLength(14);
    expect(list.find((campaign) => campaign.id === '4')).toMatchObject({ title: 'Flood Relief: Bangladesh', target: 120_000, daysLeft: 22, hazard: 'flood' });
    const leaders = await api.community.leaders();
    expect(leaders).toHaveLength(10);
    expect(leaders[0]).toMatchObject({ name: 'Sarah Johnson', donated: { 'all-time': 15_750, 'this-week': 150 } });
    expect((await api.insights.report()).fund).toEqual({ raised: 2_431_250, goal: 3_000_000, donors: 12_847 });
    await api.support.sendMessage({ name: 'Jane', email: 'jane@example.org', message: 'Hello' });
  });

  it('starts a new account empty', async () => {
    const api = create();
    const { id } = await api.accounts.register(newPerson('recipient'));
    expect(await api.donations.listFor(id)).toEqual([]);
    expect(await api.relief.listAid(id)).toEqual([]);
    expect(await api.community.engagement(id)).toMatchObject({ shares: 0, recruits: 0 });
    expect(await api.profiles.get(id)).toMatchObject({ twoFactor: false, cards: [], details: { phone: '', dateOfBirth: '' } });
  });

  it('fills a sample recipient account', async () => {
    const api = create();
    const { id } = await api.accounts.openSample('recipient');
    expect((await api.relief.listAid(id)).reduce((sum, payment) => sum + payment.amount, 0)).toBe(2840);
    expect((await api.relief.listRequests(id)).map((request) => request.status)).toEqual(['pending', 'approved', 'completed']);
  });

  it('saves each part of a profile without touching the rest', async () => {
    const api = create();
    const { id } = await api.accounts.openSample('donor');
    const before = await api.profiles.get(id);
    await api.profiles.save(id, { details: { ...before.details, occupation: 'Nurse', dateOfBirth: '' } });
    await api.profiles.save(id, { notifications: { ...before.notifications, smsAlerts: true } });
    await api.profiles.save(id, { cards: [...before.cards, { id: 'new-card', last4: '1111', expiry: '01/30' }] });
    const after = await api.profiles.save(id, { cards: [{ id: 'new-card', last4: '1111', expiry: '01/30' }], twoFactor: true });
    expect(after).toEqual({
      ...before, twoFactor: true, notifications: { ...before.notifications, smsAlerts: true },
      details: { ...before.details, occupation: 'Nurse', dateOfBirth: '' }, cards: [{ id: 'new-card', last4: '1111', expiry: '01/30' }],
    });
    expect(await api.profiles.get(id)).toEqual(after);
  });

  it('takes a request for help', async () => {
    const api = create();
    const { id } = await api.accounts.register(newPerson('recipient'));
    const created = await api.relief.submit(id, draft);
    expect(created).toMatchObject({ summary: 'Landslide', location: 'Kathmandu, Nepal', requestedAmount: 700, status: 'pending', documentCount: 3 });
    await api.relief.requestEmergencyAid(id);
    expect((await api.relief.listRequests(id)).map((request) => request.summary)).toEqual(['Emergency aid', 'Landslide']);
  });
});

describe('requests for help', () => {
  it('never receives the ID number or file names', async () => {
    const sent: string[] = [];
    const { api, send } = visitor(test);
    const { createApiCall } = await import('@/services/api/client');
    const { createApiRepositories } = await import('@/services/api/api-repositories');
    const spied = createApiRepositories(createApiCall('/api/v1', (url, init) => { sent.push(String(init?.body)); return send(url, init); }));
    const { id: reference } = await spied.relief.submit('guest', draft);
    expect(sent.join()).not.toMatch(/SECRET-ID-99|id\.png/);
    const [row] = await test.db.select().from(reliefRequests).where(eq(reliefRequests.reference, reference));
    expect(row).toMatchObject({ userId: null, fullName: 'Jane Doe', documentCount: 3 });
    expect(await api.relief.listRequests('guest')).toEqual([]);
  });

  it('checks the same rules as the form', async () => {
    const { api } = visitor(test);
    for (const wrong of [{ disasterType: 'Alien' }, { needs: ['Gold'] }, { needs: [] }, { requestedAmount: '0' }, { disasterDate: '2999-01-01' }, { phone: '12' }, { peopleAffected: '1.5' }]) {
      await expect(api.relief.submit('guest', { ...draft, ...wrong })).rejects.toMatchObject({ status: 400 });
    }
  });
});

describe('access', () => {
  it('needs a session for everything private', async () => {
    for (const path of ['donations', 'profile', 'relief-requests', 'aid-payments', 'engagement']) {
      const response = await test.app.inject({ url: `/api/v1/me/${path}` });
      expect([path, response.statusCode]).toEqual([path, 401]);
      expect(response.headers['content-type']).toMatch('application/problem+json');
    }
  });

  it('shows people only their own records, whatever id they ask for', async () => {
    const [one, two] = [visitor(test), visitor(test)];
    const owner = await one.api.accounts.openSample('recipient');
    await two.api.accounts.register(newPerson('recipient'));
    expect(await two.api.relief.listRequests(owner.id)).toEqual([]);
    expect(await two.api.relief.listAid(owner.id)).toEqual([]);
    expect((await two.api.profiles.get(owner.id)).cards).toEqual([]);
  });

  it('keeps emergency aid to recipients', async () => {
    const { api } = visitor(test);
    const { id } = await api.accounts.register(newPerson('donor'));
    await expect(api.relief.requestEmergencyAid(id)).rejects.toMatchObject({ status: 403 });
  });

  it('refuses changes sent from another site', async () => {
    const send = (origin: string) => test.app.inject({ method: 'POST', url: '/api/v1/auth/logout', headers: { origin, host: 'relieflink.test' } });
    expect((await send('https://evil.example')).statusCode).toBe(403);
    expect((await send('null')).statusCode).toBe(403);
    expect((await send('http://relieflink.test')).statusCode).toBe(204);
  });

  it('sets a cookie scripts cannot read, and a secure one on https', async () => {
    const cookie = async (app: TestApp) =>
      String((await app.app.inject({ method: 'POST', url: '/api/v1/auth/sample', payload: { role: 'donor' } })).headers['set-cookie']);
    expect(await cookie(test)).toMatch(/HttpOnly; SameSite=Lax/);
    const https = await startTestApp({ env: { PUBLIC_ORIGIN: 'https://relieflink.test' } });
    expect(await cookie(https)).toMatch(/Secure/);
    await https.close();
  });

  it('slows down password guessing', async () => {
    const { api } = visitor(test);
    const attempts = [];
    for (let i = 0; i < 12; i++) attempts.push(await api.accounts.signIn(newPerson()).catch((error: { status: number }) => error.status));
    expect(attempts.slice(0, 10)).toEqual(Array(10).fill(401));
    expect(attempts.slice(10)).toEqual([429, 429]);
  });
});

describe('running it', () => {
  it('hides the details of unexpected errors', async () => {
    const broken = await startTestApp({ payments: { name: 'broken', charge: () => Promise.reject(new Error('secret connection string')) } });
    const response = await broken.app.inject({
      method: 'POST', url: '/api/v1/donations', headers: { 'idempotency-key': 'x'.repeat(16) },
      payload: { method: 'card', items: [{ campaignId: '1', amount: 5, frequency: 'one-time', anonymous: false }] },
    });
    expect(response.statusCode).toBe(500);
    expect(response.body).not.toContain('secret');
    await broken.close();
  });

  it('reports health, and answers unknown addresses', async () => {
    expect((await test.app.inject({ url: '/health' })).statusCode).toBe(200);
    expect((await test.app.inject({ url: '/ready' })).statusCode).toBe(200);
    expect((await test.app.inject({ url: '/api/v1/nope' })).statusCode).toBe(404);
  });

  it('serves the web app with a strict content policy', async () => {
    const webRoot = mkdtempSync(join(tmpdir(), 'relieflink-web-'));
    writeFileSync(join(webRoot, 'index.html'), '<script>theme()</script><p>app</p>');
    const served = await startTestApp({ webRoot });
    const page = await served.app.inject({ url: '/dashboard?tab=x' });
    expect(page.body).toContain('app');
    expect(page.headers['content-security-policy']).toMatch(/script-src 'self' 'sha256-/);
    expect((await served.app.inject({ url: '/missing.js' })).statusCode).toBe(404);
    await served.close();
  });

  it('refuses to start in production without a database or address', () => {
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(/DATABASE_URL/);
    expect(() => loadConfig({ NODE_ENV: 'production', DATABASE_URL: 'postgres://x' })).toThrow(/PUBLIC_ORIGIN/);
    expect(() => loadConfig({ PORT: 'abc' })).toThrow(/PORT/);
    expect(loadConfig({ PORT: '5173' }).port).toBe(3001);
  });

  it('cleans up after itself and can load sample data again', async () => {
    const { api } = visitor(test);
    const real = await visitor(test).api.accounts.register(newPerson());
    const sample = await api.accounts.openSample('donor');
    const old = new Date(Date.now() - 8 * 86_400_000);
    await test.db.update(users).set({ createdAt: old });
    await test.db.update(sessions).set({ expiresAt: old }).where(eq(sessions.userId, real.id));
    await test.db.update(campaigns).set({ endsAt: old }).where(eq(campaigns.id, '1'));
    await runMaintenance(test.db, test.config);
    await loadSampleData(test.db);
    expect(await test.db.select().from(users).where(eq(users.id, sample.id))).toEqual([]);
    expect(await test.db.select().from(users).where(eq(users.id, real.id))).toHaveLength(1);
    expect(await test.db.select().from(sessions).where(eq(sessions.userId, real.id))).toEqual([]);
    expect(await api.campaigns.list()).toHaveLength(14);
    expect((await test.db.select().from(supportMessages)).length).toBeGreaterThan(0);
  });
});
