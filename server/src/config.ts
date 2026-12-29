import { z } from 'zod';

const flag = (fallback: boolean) =>
  z.enum(['true', 'false']).default(fallback ? 'true' : 'false').transform((value) => value === 'true');

const port = z.coerce.number().int().min(0).max(65_535).default(3001);

const Environment = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().optional(),
  /** Hosting platforms set PORT. In development it may belong to the web server, so it is ignored there. */
  PORT: port,
  API_PORT: port,
  /** postgres:// address. Without one, development keeps an embedded database in PGLITE_DIR. */
  DATABASE_URL: z.string().min(1).optional(),
  PGLITE_DIR: z.string().default('.data'),
  /** Where people open the site, such as https://relieflink.example. */
  PUBLIC_ORIGIN: z.url().optional(),
  /** Set to true only behind a proxy you control, so client addresses can be believed. */
  TRUST_PROXY: flag(false),
  /** Sample campaigns, leaderboard, impact report and sample accounts. */
  SAMPLE_DATA: flag(true),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

export interface Config {
  env: 'development' | 'test' | 'production';
  host: string;
  port: number;
  databaseUrl?: string;
  dataDir: string;
  publicOrigin?: string;
  secureCookies: boolean;
  trustProxy: boolean;
  sampleData: boolean;
  logLevel: string;
}

export function loadConfig(source: NodeJS.ProcessEnv = process.env): Config {
  const parsed = Environment.safeParse(source);
  if (!parsed.success) throw new Error(`Invalid configuration:\n${z.prettifyError(parsed.error)}`);
  const env = parsed.data;
  const production = env.NODE_ENV === 'production';
  if (production && !env.DATABASE_URL) throw new Error('Set DATABASE_URL to a PostgreSQL address.');
  if (production && !env.PUBLIC_ORIGIN) throw new Error('Set PUBLIC_ORIGIN to the address people open, such as https://relieflink.example.');
  return {
    env: env.NODE_ENV,
    host: env.HOST ?? (production ? '0.0.0.0' : '127.0.0.1'),
    port: production ? env.PORT : env.API_PORT,
    databaseUrl: env.DATABASE_URL,
    dataDir: env.PGLITE_DIR,
    publicOrigin: env.PUBLIC_ORIGIN && new URL(env.PUBLIC_ORIGIN).origin,
    secureCookies: env.PUBLIC_ORIGIN?.startsWith('https:') ?? false,
    trustProxy: env.TRUST_PROXY,
    sampleData: env.SAMPLE_DATA,
    logLevel: env.LOG_LEVEL,
  };
}
