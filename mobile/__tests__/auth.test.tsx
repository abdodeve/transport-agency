import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import React from 'react';
import { Text } from 'react-native';

import { setAuthToken } from '../src/api/client';
import { queryClient } from '../src/api/queryClient';
import { AuthGate } from '../src/auth/AuthGate';
import { AuthProvider, useAuth } from '../src/auth/AuthContext';
import fr from '../src/i18n/fr';
import LoginScreen from '../app/(auth)/login';
import PhoneScreen from '../app/(auth)/phone';
import RegisterScreen from '../app/(auth)/register';

const mockSegments: string[] = [];
const mockReplace = jest.fn();
jest.mock('expo-router', () => {
  return {
    Link: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    useSegments: () => mockSegments,
    useRouter: () => ({ replace: mockReplace }),
  };
});

const store: Record<string, string> = {};
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (k: string) => store[k] ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => {
    store[k] = v;
  }),
  deleteItemAsync: jest.fn(async (k: string) => {
    delete store[k];
  }),
}));
jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  getExpoPushTokenAsync: jest.fn(async () => ({ data: 'ExponentPushToken[abc]' })),
}));

type Reply = { status: number; body?: unknown };
function mockApi(routes: Record<string, Reply>) {
  const fn = jest.fn(async (url: string, init?: RequestInit) => {
    const key = `${init?.method ?? 'GET'} ${url}`;
    const reply = routes[key] ?? { status: 204 };
    return {
      ok: reply.status < 300,
      status: reply.status,
      json: async () => reply.body ?? {},
    };
  });
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
}

const user = (over: object = {}) => ({
  id: 1,
  email: 'a@b.fr',
  name: 'Ana',
  phone: '+33612345678',
  role: 'client',
  identity_verified: false,
  location_ids: [],
  ...over,
});

function Gated() {
  return (
    <AuthProvider>
      <AuthGate>
        <Text>app</Text>
      </AuthGate>
      <LoginScreen />
    </AuthProvider>
  );
}

beforeEach(() => {
  for (const k of Object.keys(store)) delete store[k];
  mockSegments.length = 0;
  mockReplace.mockClear();
  setAuthToken(null);
});

async function signInWith(routes: Record<string, Reply>, ui: React.ReactElement) {
  mockApi(routes);
  await render(<AuthProvider>{ui}</AuthProvider>);
  await fireEvent.changeText(await screen.findByPlaceholderText(fr.auth.email), 'a@b.fr');
  await fireEvent.changeText(screen.getByPlaceholderText(fr.auth.password), 'motdepasse1');
}

test('shows login screen when signed out', async () => {
  mockApi({});
  await render(<Gated />);
  expect(await screen.findByText(fr.auth.noAccount)).toBeTruthy();
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/(auth)/login'));
});

test('wrong password shows French error from 401', async () => {
  await signInWith({ 'POST /auth/login': { status: 401, body: { detail: 'x' } } }, <LoginScreen />);
  await fireEvent.press(screen.getByText(fr.auth.signIn));
  expect(await screen.findByText(fr.auth.wrongCredentials)).toBeTruthy();
});

test('register with existing email shows French error from 409', async () => {
  mockApi({ 'POST /auth/register': { status: 409, body: { detail: 'x' } } });
  await render(
    <AuthProvider>
      <RegisterScreen />
    </AuthProvider>,
  );
  await fireEvent.changeText(await screen.findByPlaceholderText(fr.auth.name), 'Ana');
  await fireEvent.changeText(screen.getByPlaceholderText(fr.auth.email), 'a@b.fr');
  await fireEvent.changeText(screen.getByPlaceholderText(fr.auth.password), 'motdepasse1');
  await fireEvent.press(screen.getByText(fr.auth.register));
  expect(await screen.findByText(fr.auth.emailTaken)).toBeTruthy();
});

test('redirects to phone step when user has no phone', async () => {
  const api = mockApi({
    'POST /auth/login': { status: 200, body: { access_token: 't', user: user({ phone: null }) } },
  });
  await render(<Gated />);
  await fireEvent.changeText(await screen.findByPlaceholderText(fr.auth.email), 'a@b.fr');
  await fireEvent.changeText(screen.getByPlaceholderText(fr.auth.password), 'motdepasse1');
  await fireEvent.press(screen.getByText(fr.auth.signIn));
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/(auth)/phone'));
  await waitFor(() =>
    expect(api.mock.calls.some(([u, i]) => u.endsWith('/me/push-token') && i?.method === 'PUT')).toBe(true),
  );
});

test('invalid phone shows French error from 422', async () => {
  store.token = 't';
  mockApi({
    'GET /me': { status: 200, body: user({ phone: null }) },
    'PUT /me/phone': { status: 422, body: { detail: 'Invalid phone number' } },
  });
  await render(
    <AuthProvider>
      <PhoneScreen />
    </AuthProvider>,
  );
  await fireEvent.changeText(await screen.findByPlaceholderText(fr.auth.phone), '123');
  await fireEvent.press(screen.getByText(fr.auth.savePhone));
  expect(await screen.findByText(fr.auth.invalidPhone)).toBeTruthy();
});

test('pro user lands on pro home', async () => {
  store.token = 't';
  mockApi({ 'GET /me': { status: 200, body: user({ role: 'pro', location_ids: [3] }) } });
  await render(
    <AuthProvider>
      <AuthGate>
        <Text>app</Text>
      </AuthGate>
    </AuthProvider>,
  );
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/(pro)'));
});

test('signs in even when secure storage is unavailable (web)', async () => {
  (SecureStore.setItemAsync as jest.Mock).mockRejectedValueOnce(new Error('unavailable'));
  mockApi({
    'POST /auth/login': { status: 200, body: { access_token: 't', user: user() } },
  });
  await render(<Gated />);
  await fireEvent.changeText(await screen.findByPlaceholderText(fr.auth.email), 'a@b.fr');
  await fireEvent.changeText(screen.getByPlaceholderText(fr.auth.password), 'motdepasse1');
  await fireEvent.press(screen.getByText(fr.auth.signIn));
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/(client)'));
});

test('sign out clears the React Query cache', async () => {
  store.token = 't';
  mockApi({ 'GET /me': { status: 200, body: user() } });
  queryClient.setQueryData(['shipments', 'sent'], [{ id: 1 }]);
  function Out() {
    const { signOut, loading } = useAuth();
    return loading ? null : <Text onPress={signOut}>out</Text>;
  }
  await render(
    <AuthProvider>
      <Out />
    </AuthProvider>,
  );
  expect(queryClient.getQueryData(['shipments', 'sent'])).toBeTruthy();
  await fireEvent.press(await screen.findByText('out'));
  expect(queryClient.getQueryData(['shipments', 'sent'])).toBeUndefined();
});

test('starting a new session clears the React Query cache', async () => {
  queryClient.setQueryData(['shipments', 'sent'], [{ id: 1 }]);
  mockApi({
    'POST /auth/login': { status: 200, body: { access_token: 't', user: user() } },
  });
  await render(<Gated />);
  await fireEvent.changeText(await screen.findByPlaceholderText(fr.auth.email), 'a@b.fr');
  await fireEvent.changeText(screen.getByPlaceholderText(fr.auth.password), 'motdepasse1');
  await fireEvent.press(screen.getByText(fr.auth.signIn));
  await waitFor(() => expect(queryClient.getQueryData(['shipments', 'sent'])).toBeUndefined());
});
