import type { FastifyInstance } from 'fastify';
import { hasZodFastifySchemaValidationErrors } from 'fastify-type-provider-zod';

/** An error whose message is safe to show to the person using the site. */
export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

const TITLES: Record<number, string> = {
  400: 'Bad request', 401: 'Not signed in', 403: 'Not allowed', 404: 'Not found', 409: 'Conflict',
  413: 'Too large', 415: 'Unsupported format', 429: 'Too many requests', 500: 'Server error', 503: 'Unavailable',
};

export interface Problem {
  title: string;
  status: number;
  detail: string;
  requestId: string;
  /** What is wrong with each field, when the input was not valid. */
  errors?: { path: string; message: string }[];
}

/** Every failure leaves as an RFC 9457 problem document. Unexpected ones are logged and kept vague. */
export function installErrorHandling(app: FastifyInstance): void {
  const problem = (status: number, detail: string, requestId: string, errors?: Problem['errors']): Problem => ({
    title: TITLES[status] ?? 'Error', status, detail, requestId, errors,
  });

  app.setErrorHandler((error, request, reply) => {
    reply.type('application/problem+json');
    if (hasZodFastifySchemaValidationErrors(error)) {
      const errors = error.validation.map((issue) => ({
        path: issue.instancePath.replace(/^\//, '').replaceAll('/', '.'),
        message: issue.message ?? 'Not valid.',
      }));
      return reply.code(400).send(problem(400, 'Some of what was sent is not valid.', request.id, errors));
    }
    const status = error instanceof HttpError ? error.status : (error as { statusCode?: number }).statusCode ?? 500;
    if (status >= 500) {
      request.log.error({ err: error }, 'request failed');
      return reply.code(500).send(problem(500, 'Something went wrong on our side. Try again.', request.id));
    }
    return reply.code(status).send(problem(status, (error as Error).message, request.id));
  });
}
