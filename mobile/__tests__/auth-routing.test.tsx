import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import fr from '../src/i18n/fr';

jest.mock('expo-secure-store', () => ({
  // Web has no SecureStore implementation: every call rejects.
  getItemAsync: jest.fn(async () => {
    throw new Error('unavailable');
  }),
  setItemAsync: jest.fn(async () => {
    throw new Error('unavailable');
  }),
  deleteItemAsync: jest.fn(async () => {
    throw new Error('unavailable');
  }),
}));
jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(async () => ({ status: 'denied' })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'denied' })),
  getExpoPushTokenAsync: jest.fn(async () => ({ data: 'token' })),
}));

function mockApi() {
  const calls: string[] = [];
  const user = {
    id: 1,
    email: 'a@b.fr',
    name: 'Ana',
    phone: '+33612345678',
    role: 'client',
    identity_verified: false,
    location_ids: [],
  };
  globalThis.fetch = jest.fn(async (url: string) => {
    calls.push(url);
    if (url.endsWith('/auth/login')) {
      return { ok: true, status: 200, json: async () => ({ access_token: 't', user }) };
    }
    if (url.endsWith('/me')) {
      return { ok: true, status: 200, json: async () => user };
    }
    return { ok: true, status: 200, json: async () => [] };
  }) as unknown as typeof fetch;
  return calls;
}

test('successful login on web leaves the login route and shows the client home', async () => {
  const calls = mockApi();
  const router = await renderRouter('./app', { initialUrl: '/login' });

  await fireEvent.changeText(await screen.findByPlaceholderText(fr.auth.email), 'a@b.fr');
  await fireEvent.changeText(screen.getByPlaceholderText(fr.auth.password), 'motdepasse1');
  await fireEvent.press(screen.getByText(fr.auth.signIn));
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });

  expect(router.getPathname()).toBe('/');
  expect(calls).toEqual(['/auth/login', '/agencies']);
}, 15000);
