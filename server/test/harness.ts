import { randomBytes } from 'node:crypto';
import pg from 'pg';
import { createApiRepositories } from '@/services/api/api-repositories';
import { createApiCall } from '@/services/api/client';
import { buildApp, type AppOptions } from '../src/app';
import { loadConfig } from '../src/config';
import { connectEmbedded, connectPostgres, type DatabaseHandle } from '../src/db/client';
import { loadSampleData } from '../src/db/sample-data';
import { simulatedGateway, type PaymentGateway } from '../src/modules/donations/payment-gateway';

export const usesRealPostgres = Boolean(process.env.TEST_DATABASE_URL);

/** A fresh database each time: in memory, or on the server at TEST_DATABASE_URL. */
async function freshDatabase(): Promise<DatabaseHandle> {
  const server = process.env.TEST_DATABASE_URL;
  if (!server) return connectEmbedded();
  const name = `relieflink_test_${randomBytes(6).toString('hex')}`;
  const run = async (statement: string) => {
    const admin = new pg.Client({ connectionString: server });
    await admin.connect();
    await admin.query(statement).finally(() => admin.end());
  };
  await run(`create database ${name}`);
  const url = new URL(server);
  url.pathname = `/${name}`;
  const handle = await connectPostgres(url.href);
  return { ...handle, close: async () => { await handle.close(); await run(`drop database ${name}`); } };
}

export interface TestOptions extends AppOptions {
  payments?: PaymentGateway;
  env?: NodeJS.ProcessEnv;
}

export async function startTestApp({ payments = simulatedGateway, env, ...options }: TestOptions = {}) {
  const database = await freshDatabase();
  await database.migrate();
  await loadSampleData(database.db);
  const config = loadConfig({ NODE_ENV: 'test', ...env });
  const app = await buildApp({ config, db: database.db, payments }, { requestsPerMinute: 100_000, ...options });
  return { app, db: database.db, config, close: async () => { await app.close(); await database.close(); } };
}

export type TestApp = Awaited<ReturnType<typeof startTestApp>>;

let visitors = 0;

/** A browser of its own: keeps cookies, and has its own address so rate limits don't mix. */
export function visitor({ app }: TestApp) {
  const jar = new Map<string, string>();
  const remoteAddress = `10.0.${Math.floor(++visitors / 250)}.${visitors % 250}`;
  const send: typeof fetch = async (input, init = {}) => {
    const response = await app.inject({
      method: (init.method ?? 'GET') as 'GET',
      url: String(input),
      headers: { ...(init.headers as Record<string, string>), cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') },
      payload: init.body as string | undefined,
      remoteAddress,
    });
    for (const cookie of response.cookies) {
      if (cookie.value) jar.set(cookie.name, cookie.value);
      else jar.delete(cookie.name);
    }
    return new Response(response.statusCode === 204 ? null : response.body, { status: response.statusCode, headers: response.headers as Record<string, string> });
  };
  return { api: createApiRepositories(createApiCall('/api/v1', send)), send, jar };
}

let people = 0;
export const newPerson = (role: 'donor' | 'recipient' = 'donor') => ({
  name: 'Test Person', email: `person${++people}@example.org`, password: `test-only-${people}`, role,
});
