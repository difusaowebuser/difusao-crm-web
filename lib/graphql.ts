const endpoint = process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:4000/graphql';

export class GraphQLRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GraphQLRequestError';
  }
}

/** Executa uma operação GraphQL contra a API do Difusão CRM. */
export async function gql<T>(
  query: string,
  variables?: Record<string, unknown>,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(endpoint, {
    ...init,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-system-password': process.env.NEXT_PUBLIC_SYSTEM_PASSWORD ?? '', ...(init?.headers ?? {}) },
    body: JSON.stringify({ query, variables }),
  });

  const payload = (await res.json()) as {
    data?: T;
    errors?: { message: string }[];
  };

  if (payload.errors?.length) {
    throw new GraphQLRequestError(payload.errors.map((e) => e.message).join(' · '));
  }
  if (!payload.data) {
    throw new GraphQLRequestError('A API não retornou dados.');
  }
  return payload.data;
}
