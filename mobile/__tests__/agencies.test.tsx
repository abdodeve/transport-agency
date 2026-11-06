import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';

import AgencyScreen from '../app/(client)/agency/[id]';
import ClientHome from '../app/(client)/index';
import fr from '../src/i18n/fr';

jest.mock('expo-router', () => {
  const { Text } = require('react-native');
  return {
    Link: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    useLocalSearchParams: () => ({ id: '1' }),
    Text,
  };
});
jest.mock('../src/auth/AuthContext', () => ({ useAuth: () => ({ signOut: jest.fn() }) }));

const agency = {
  id: 1,
  name: 'Trans Sud',
  accepted_products: ['Vêtements', 'Électronique'],
  locations: [{ id: 1, city: 'Lyon', address: '1 rue A' }],
  routes: [
    {
      id: 1,
      origin_city: 'Lyon',
      destination_city: 'Alger',
      departure_date: '2026-11-12',
      estimated_arrival_date: '2026-11-15',
    },
  ],
};

function mockApi(handler: (url: string) => unknown) {
  const fn = jest.fn(async (url: string) => ({
    ok: true,
    status: 200,
    json: async () => handler(url),
  }));
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
}

async function wrap(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return await render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

test('typing a query refetches and lists agencies', async () => {
  const fetchMock = mockApi((url) =>
    url.includes('q=Lyon') ? [agency] : [agency, { ...agency, id: 2, name: 'Nord Express' }],
  );
  await wrap(<ClientHome />);
  expect(await screen.findByText('Nord Express')).toBeTruthy();

  fireEvent.changeText(screen.getByPlaceholderText(fr.agencies.searchPlaceholder), 'Lyon');

  await waitFor(() => expect(screen.queryByText('Nord Express')).toBeNull());
  expect(screen.getByText('Trans Sud')).toBeTruthy();
  expect(fetchMock.mock.calls.some(([u]) => String(u).includes('/agencies?q=Lyon'))).toBe(true);
});

test('agency screen shows accepted products and route dates', async () => {
  mockApi(() => agency);
  await wrap(<AgencyScreen />);
  expect(await screen.findByText('Trans Sud')).toBeTruthy();
  expect(screen.getByText('Vêtements')).toBeTruthy();
  expect(screen.getByText('Électronique')).toBeTruthy();
  expect(screen.getByText('Lyon → Alger')).toBeTruthy();
  expect(screen.getByText(`${fr.agencies.departure} : 12 novembre 2026`)).toBeTruthy();
  expect(screen.getByText(`${fr.agencies.arrival} : 15 novembre 2026`)).toBeTruthy();
});

test('empty result shows French empty-state text', async () => {
  mockApi(() => []);
  await wrap(<ClientHome />);
  expect(await screen.findByText(fr.agencies.empty)).toBeTruthy();
});
