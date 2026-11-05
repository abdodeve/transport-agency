import { ApiError, apiFetch, setAuthToken } from '../src/api/client';

function mockFetch(status: number, body: unknown) {
  const fn = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
}

afterEach(() => {
  setAuthToken(null);
});

test('adds bearer token after setAuthToken', async () => {
  const fetchMock = mockFetch(200, { ok: true });
  setAuthToken('abc');

  await apiFetch('/health');

  const init = fetchMock.mock.calls[0][1] as RequestInit;
  expect(new Headers(init.headers).get('Authorization')).toBe('Bearer abc');
});

test('throws ApiError with status and detail on 422', async () => {
  mockFetch(422, { detail: 'phone invalide' });

  const error = (await apiFetch('/shipments').catch((e) => e)) as ApiError;

  expect(error).toBeInstanceOf(ApiError);
  expect(error.status).toBe(422);
  expect(error.detail).toBe('phone invalide');
});
