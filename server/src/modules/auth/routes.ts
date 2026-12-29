import { z } from 'zod';
import { MIN_PASSWORD } from '@/domain/profile';
import { createSampleAccount } from '../../db/sample-data';
import { limit, signedIn, type Module } from '../../http/context';
import { HttpError } from '../../http/errors';
import { account, email, filled, nothing, role } from '../../http/schemas';
import { changePassword, deleteAccount, register, signIn, updateAccount } from './service';
import { endOtherSessions, endSession, SESSION_COOKIE, startSession } from './sessions';

const password = z.string().min(1).max(200);
const newPassword = z.string().min(MIN_PASSWORD, `Use at least ${MIN_PASSWORD} characters.`).max(200);
/** The web app shrinks photos to 256 pixels, so this leaves plenty of room. */
const photo = z.string().max(200_000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/, 'Choose a JPG, PNG or WebP image.');

export const authModule: Module = (api, { db, config }) => {
  const tags = ['accounts'];

  api.get('/session', { schema: { tags, summary: 'Who is signed in', response: { 200: z.object({ account: account.nullable() }) } } },
    async (request) => ({ account: request.account }));

  api.post('/auth/register', {
    config: limit(10),
    schema: { tags, summary: 'Create an account and sign in', body: z.object({ name: filled(120), email, password: newPassword, role }), response: { 201: account } },
  }, async (request, reply) => {
    const created = await register(db, request.body);
    await startSession(db, config, reply, created.id);
    return reply.code(201).send(created);
  });

  api.post('/auth/login', {
    config: limit(10),
    schema: { tags, summary: 'Sign in', body: z.object({ email, password, role }), response: { 200: account } },
  }, async (request, reply) => {
    const found = await signIn(db, request.body);
    await startSession(db, config, reply, found.id);
    return found;
  });

  api.post('/auth/sample', {
    config: limit(10),
    schema: { tags, summary: 'Open a private sample account', body: z.object({ role }), response: { 201: account } },
  }, async (request, reply) => {
    if (!config.sampleData) throw new HttpError(404, 'Sample accounts are turned off.');
    const created = await createSampleAccount(db, request.body.role);
    await startSession(db, config, reply, created.id);
    return reply.code(201).send(created);
  });

  api.post('/auth/logout', { schema: { tags, summary: 'Sign out', response: { 204: nothing } } }, async (request, reply) => {
    await endSession(db, config, reply, request.cookies[SESSION_COOKIE]);
    return reply.code(204).send(null);
  });

  api.patch('/me', {
    schema: { tags, summary: 'Change name, email or photo', body: z.object({ name: filled(120), email, photo }).partial(), response: { 200: account } },
  }, async (request) => updateAccount(db, signedIn(request).id, request.body));

  api.put('/me/password', {
    config: limit(10),
    schema: { tags, summary: 'Change password and sign out other devices', body: z.object({ current: password, next: newPassword }), response: { 204: nothing } },
  }, async (request, reply) => {
    const me = signedIn(request);
    await changePassword(db, me, request.body.current, request.body.next);
    await endOtherSessions(db, me.id, request.cookies[SESSION_COOKIE]!);
    return reply.code(204).send(null);
  });

  api.post('/me/delete', {
    config: limit(10),
    schema: { tags, summary: 'Delete the account and its personal data', body: z.object({ password: z.string().max(200) }), response: { 204: nothing } },
  }, async (request, reply) => {
    await deleteAccount(db, signedIn(request), request.body.password);
    await endSession(db, config, reply);
    return reply.code(204).send(null);
  });
};
