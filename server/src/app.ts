import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import cookie from '@fastify/cookie';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import { sql } from 'drizzle-orm';
import Fastify, { type FastifyServerOptions } from 'fastify';
import { jsonSchemaTransform, serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import type { Api, Services } from './http/context';
import { HttpError, installErrorHandling } from './http/errors';
import { authModule } from './modules/auth/routes';
import { accountForToken, SESSION_COOKIE } from './modules/auth/sessions';
import { campaignsModule } from './modules/campaigns/routes';
import { communityModule } from './modules/community/routes';
import { donationsModule } from './modules/donations/routes';
import { profilesModule } from './modules/profiles/routes';
import { reliefModule } from './modules/relief/routes';

const MODULES = [authModule, profilesModule, campaignsModule, donationsModule, reliefModule, communityModule];
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export interface AppOptions {
  logger?: FastifyServerOptions['logger'];
  /** Requests a minute from one address, across the API. */
  requestsPerMinute?: number;
  /** Folder holding the built web app. Leave out to serve the API alone. */
  webRoot?: string;
}

/** Lets index.html keep its inline theme script while every other inline script stays blocked. */
function inlineScriptHashes(html: string): string[] {
  return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
    ([, code]) => `'sha256-${createHash('sha256').update(code!).digest('base64')}'`,
  );
}

export async function buildApp(services: Services, options: AppOptions = {}): Promise<Api> {
  const { config, db } = services;
  const app: Api = Fastify({
    logger: options.logger ?? false,
    trustProxy: config.trustProxy,
    // Photos arrive as text of up to 200 kB. Nothing else comes close.
    bodyLimit: 300 * 1024,
  });
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  installErrorHandling(app);

  const webRoot = options.webRoot && existsSync(join(options.webRoot, 'index.html')) ? options.webRoot : undefined;
  const https = config.secureCookies;
  await app.register(helmet, {
    contentSecurityPolicy: webRoot
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", ...inlineScriptHashes(readFileSync(join(webRoot, 'index.html'), 'utf8'))],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", 'data:', 'blob:'],
            fontSrc: ["'self'", 'data:'],
            upgradeInsecureRequests: https ? [] : null,
          },
        }
      : false,
    strictTransportSecurity: https,
  });
  await app.register(cookie);
  await app.register(rateLimit, {
    max: options.requestsPerMinute ?? 300,
    timeWindow: '1 minute',
    allowList: (request) => !request.url.startsWith('/api/'),
    errorResponseBuilder: (_request, context) => new HttpError(429, `Too many tries. Wait ${context.after} and try again.`),
  });

  // Interactive API reference, for development.
  if (config.env === 'development') {
    const [{ default: swagger }, { default: swaggerUi }] = await Promise.all([import('@fastify/swagger'), import('@fastify/swagger-ui')]);
    await app.register(swagger, {
      openapi: { info: { title: 'ReliefLink API', version: '1' } },
      transform: jsonSchemaTransform,
    });
    await app.register(swaggerUi, { routePrefix: '/api/docs' });
  }

  app.get('/health', { logLevel: 'warn' }, async () => ({ status: 'ok' }));
  app.get('/ready', { logLevel: 'warn' }, async (request) => {
    await db.execute(sql`select 1`).catch((error: unknown) => {
      request.log.error({ err: error }, 'database is not reachable');
      throw new HttpError(503, 'The database is not reachable.');
    });
    return { status: 'ok' };
  });

  await app.register(async (api: Api) => {
    api.decorateRequest('account', null);

    // A page on another site must not be able to act with this site's cookie.
    api.addHook('onRequest', async (request) => {
      const { origin, host } = request.headers;
      if (SAFE_METHODS.has(request.method) || !origin || origin === config.publicOrigin) return;
      if (!URL.canParse(origin) || new URL(origin).host !== host) throw new HttpError(403, 'Requests from other sites are not allowed.');
    });
    api.addHook('onRequest', async (request) => {
      const token = request.cookies[SESSION_COOKIE];
      if (token) request.account = await accountForToken(db, token);
    });
    // Answers depend on who is asking, so no cache may keep them.
    api.addHook('onSend', async (_request, reply) => {
      reply.header('cache-control', 'no-store');
    });
    for (const module of MODULES) module(api, services);
  }, { prefix: '/api/v1' });

  if (webRoot) {
    await app.register(fastifyStatic, {
      root: webRoot,
      wildcard: false,
      setHeaders: (reply, path) => {
        // Built files have a hash in their name, so they never change. The page itself does.
        reply.header('cache-control', path.includes('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache');
      },
    });
  }
  app.setNotFoundHandler((request, reply) => {
    const isPage = request.method === 'GET' && !request.url.startsWith('/api/') && !/\.\w+($|\?)/.test(request.url);
    if (webRoot && isPage) return reply.sendFile('index.html');
    throw new HttpError(404, 'There is nothing at this address.');
  });
  return app;
}
