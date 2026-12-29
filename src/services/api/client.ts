/** A refusal from the server, with a message meant for the person using the site. */
export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export interface ApiRequest {
  method?: 'POST' | 'PATCH' | 'PUT';
  body?: unknown;
  headers?: Record<string, string>;
}

export type ApiCall = <T>(path: string, request?: ApiRequest) => Promise<T>;

interface Problem {
  detail?: string;
  errors?: { message: string }[];
}

export function createApiCall(base = '/api/v1', send: typeof fetch = (...args) => fetch(...args)): ApiCall {
  return async <T>(path: string, { method, body, headers }: ApiRequest = {}): Promise<T> => {
    const response = await send(base + path, {
      method: method ?? 'GET',
      headers: { ...headers, ...(body !== undefined && { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
    }).catch(() => {
      throw new ApiError(0, "ReliefLink can't be reached. Check your connection and try again.");
    });
    if (response.ok) return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
    // A proxy in front of the server may answer with something other than JSON.
    const problem = (await response.json().catch(() => ({}))) as Problem;
    throw new ApiError(response.status, problem.errors?.[0]?.message ?? problem.detail ?? 'Something went wrong. Try again.');
  };
}
