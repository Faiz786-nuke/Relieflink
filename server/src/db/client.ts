import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from './schema';

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

export interface DatabaseHandle {
  db: Database;
  migrate(): Promise<void>;
  close(): Promise<void>;
}

/** Found from both src/db (development) and dist (built). */
function migrationsFolder(): string {
  let folder = dirname(fileURLToPath(import.meta.url));
  while (!existsSync(join(folder, 'migrations'))) {
    const parent = dirname(folder);
    if (parent === folder) throw new Error('The migrations folder is missing.');
    folder = parent;
  }
  return join(folder, 'migrations');
}

export async function connectPostgres(connectionString: string): Promise<DatabaseHandle> {
  const [{ Pool }, { drizzle }, { migrate }] = await Promise.all([
    import('pg').then((module) => module.default),
    import('drizzle-orm/node-postgres'),
    import('drizzle-orm/node-postgres/migrator'),
  ]);
  const pool = new Pool({ connectionString, max: 10, connectionTimeoutMillis: 10_000, statement_timeout: 15_000 });
  // Without a listener, a dropped idle connection would stop the process. The pool replaces it.
  pool.on('error', (error) => console.error('Idle database connection failed:', error.message));
  const db = drizzle({ client: pool, schema });
  return { db, migrate: () => migrate(db, { migrationsFolder: migrationsFolder() }), close: () => pool.end() };
}

/** PostgreSQL running inside Node, for development and tests. No directory means in memory. */
export async function connectEmbedded(directory?: string): Promise<DatabaseHandle> {
  const [{ PGlite }, { drizzle }, { migrate }] = await Promise.all([
    import('@electric-sql/pglite'),
    import('drizzle-orm/pglite'),
    import('drizzle-orm/pglite/migrator'),
  ]);
  if (directory) mkdirSync(directory, { recursive: true });
  const client = await PGlite.create(directory);
  const db = drizzle({ client, schema });
  return { db, migrate: () => migrate(db, { migrationsFolder: migrationsFolder() }), close: () => client.close() };
}

export const connect = (options: { databaseUrl?: string; dataDir: string }) =>
  options.databaseUrl ? connectPostgres(options.databaseUrl) : connectEmbedded(options.dataDir);

/** True when a write broke a uniqueness rule, on either driver. */
export function isUniqueViolation(error: unknown): boolean {
  const { code, cause } = error as { code?: string; cause?: { code?: string } };
  return code === '23505' || cause?.code === '23505';
}
