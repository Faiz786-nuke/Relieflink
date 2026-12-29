import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildApp } from './app';
import { loadConfig } from './config';
import { connect } from './db/client';
import { loadSampleData } from './db/sample-data';
import { runMaintenance } from './maintenance';
import { simulatedGateway } from './modules/donations/payment-gateway';

const HOUR = 3_600_000;

if (existsSync('.env')) process.loadEnvFile('.env');
const config = loadConfig();
const database = await connect(config);

// In production, migrations are a separate step before release: see migrate.ts.
if (config.env !== 'production') {
  await database.migrate();
  if (config.sampleData) await loadSampleData(database.db);
}

const app = await buildApp(
  { config, db: database.db, payments: simulatedGateway },
  {
    logger: {
      level: config.logLevel,
      ...(config.env === 'development' && { transport: { target: 'pino-pretty', options: { ignore: 'pid,hostname,reqId', singleLine: true } } }),
    },
    // Both src/ and dist/ sit inside server/, two levels under the web app's build.
    webRoot: config.env === 'production' ? fileURLToPath(new URL('../../dist', import.meta.url)) : undefined,
  },
);

const maintain = () => runMaintenance(database.db, config).catch((error: unknown) => app.log.error({ err: error }, 'maintenance failed'));
await maintain();
const timer = setInterval(maintain, HOUR);

let stopping = false;
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, async () => {
    if (stopping) return;
    stopping = true;
    clearInterval(timer);
    // Lets requests in progress finish before the database closes.
    await app.close();
    await database.close();
    process.exit(0);
  });
}

await app.listen({ host: config.host, port: config.port });
