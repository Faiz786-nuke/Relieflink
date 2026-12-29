import { z } from 'zod';
import { FREQUENCIES, validateAmount } from '@/domain/donation';
import { limit, signedIn, type Module } from '../../http/context';
import { donation, filled, nothing, paymentMethod } from '../../http/schemas';
import { cancelRecurring, checkout, listDonations } from './service';

const amount = z.number().superRefine((value, context) => {
  const message = validateAmount(value);
  if (message) context.addIssue({ code: 'custom', message });
});

const Checkout = z.object({
  method: paymentMethod,
  items: z.array(z.object({ campaignId: filled(64), amount, frequency: z.enum(FREQUENCIES), anonymous: z.boolean() })).min(1).max(50),
});

export const donationsModule: Module = (api, { db, payments }) => {
  const tags = ['donations'];

  api.get('/me/donations', { schema: { tags, summary: 'Your donations, newest first', response: { 200: z.array(donation) } } },
    (request) => listDonations(db, signedIn(request).id));

  api.post('/donations', {
    config: limit(20),
    schema: {
      tags,
      summary: 'Pay for a cart. Works without an account',
      description: 'Send the same Idempotency-Key when retrying. The first result is returned and nothing is paid twice.',
      headers: z.object({ 'idempotency-key': z.string().min(16).max(1000) }),
      body: Checkout,
      response: { 201: z.array(donation) },
    },
  }, async (request, reply) => {
    const done = await checkout(db, payments, { donor: request.account, key: request.headers['idempotency-key'], ...request.body });
    return reply.code(201).send(done);
  });

  api.post('/me/donations/:id/cancel', {
    schema: { tags, summary: 'Stop a repeating donation', params: z.object({ id: z.uuid() }), response: { 204: nothing } },
  }, async (request, reply) => {
    await cancelRecurring(db, signedIn(request).id, request.params.id);
    return reply.code(204).send(null);
  });
};
