import { existsSync } from 'node:fs';
import { loadConfig } from './config';
import { connect } from './db/client';
import { loadSampleData } from './db/sample-data';

// Run once per release, before starting the new version.
if (existsSync('.env')) process.loadEnvFile('.env');
const config = loadConfig();
const database = await connect(config);
try {
  await database.migrate();
  if (config.sampleData) await loadSampleData(database.db);
  console.log('Database is up to date.');
} finally {
  await database.close();
}
