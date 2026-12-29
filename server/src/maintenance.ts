import { lt } from 'drizzle-orm';
import type { Config } from './config';
import type { Database } from './db/client';
import { removeOldSampleAccounts, renewSampleCampaigns } from './db/sample-data';
import { sessions } from './db/schema';

/** Housekeeping. Every part can run twice at once without harm. */
export async function runMaintenance(db: Database, config: Config): Promise<void> {
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  if (!config.sampleData) return;
  await removeOldSampleAccounts(db);
  await renewSampleCampaigns(db);
}
