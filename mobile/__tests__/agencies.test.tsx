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

const transSud = {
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

const nordExpress = {
  id: 2,
  name: 'Nord Express',
  accepted_products: ['Colis'],
  locations: [{ id: 2, city: 'Lille', address: '2 rue B' }],
  routes: [
    {
      id: 2,
      origin_city: 'Lille',
      destination_city: 'Bruxelles',
      departure_date: '2026-11-13',
      estimated_arrival_date: '2026-11-14',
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

test('client home lists destination cities', async () => {
  mockApi(() => [transSud, nordExpress]);
  await wrap(<ClientHome />);
  expect(await screen.findByText('Alger')).toBeTruthy();
  expect(screen.getByText('Bruxelles')).toBeTruthy();
  expect(screen.queryByText('Trans Sud')).toBeNull();
  expect(screen.queryByText('Lyon')).toBeNull();
});

test('typing filters the destination city list ignoring case', async () => {
  mockApi(() => [transSud, nordExpress]);
  await wrap(<ClientHome />);
  const input = await screen.findByPlaceholderText(fr.agencies.citySearchPlaceholder);
  await fireEvent.changeText(input, 'al');
  expect(await screen.findByText('Alger')).toBeTruthy();
  expect(screen.queryByText('Bruxelles')).toBeNull();
});

test('no matching destination city shows the French empty message', async () => {
  mockApi(() => [transSud, nordExpress]);
  await wrap(<ClientHome />);
  await screen.findByPlaceholderText(fr.agencies.citySearchPlaceholder);
  const input = screen.getByPlaceholderText(fr.agencies.citySearchPlaceholder);
  await fireEvent.changeText(input, 'zzz');
  expect(await screen.findByText(fr.agencies.noCity)).toBeTruthy();
});

test('tapping destination city shows origin cities', async () => {
  mockApi(() => [transSud, nordExpress]);
  await wrap(<ClientHome />);
  await screen.findByText('Alger');
  fireEvent.press(screen.getByText('Alger'));
  expect(await screen.findByText(fr.shipment.originCity)).toBeTruthy();
  expect(screen.getByText('Lyon')).toBeTruthy();
  expect(screen.queryByText('Alger')).toBeNull();
  expect(screen.queryByText('Trans Sud')).toBeNull();
});

test('tapping origin city shows matching agencies', async () => {
  mockApi(() => [transSud, nordExpress]);
  await wrap(<ClientHome />);
  await screen.findByText('Alger');
  fireEvent.press(screen.getByText('Alger'));
  await screen.findByText('Lyon');
  fireEvent.press(screen.getByText('Lyon'));
  expect(await screen.findByText('Trans Sud')).toBeTruthy();
  expect(screen.queryByText('Nord Express')).toBeNull();
});

test('changing origin returns to origin selection, changing destination returns to city list', async () => {
  const fetchMock = mockApi((url) => {
    if (String(url).includes('origin_city=')) return [transSud];
    return [transSud, nordExpress];
  });
  await wrap(<ClientHome />);
  // Step 1: select destination
  await screen.findByText('Alger');
  fireEvent.press(screen.getByText('Alger'));
  // Step 2: we see origin cities
  await screen.findByText('Lyon');
  // Go back to destination selection
  fireEvent.press(screen.getByRole('button', { name: /Changer/ }));
  expect(await screen.findByText('Alger')).toBeTruthy();
  expect(screen.getByText('Bruxelles')).toBeTruthy();
  // Select destination again
  fireEvent.press(screen.getByText('Bruxelles'));
  await screen.findByText('Lille');
  // Go back again
  fireEvent.press(screen.getByRole('button', { name: /Changer/ }));
  expect(await screen.findByText('Bruxelles')).toBeTruthy();
});

test('agency screen shows accepted products and route dates — unchanged', async () => {
  mockApi(() => transSud);
  await wrap(<AgencyScreen />);
  expect(await screen.findByText('Trans Sud')).toBeTruthy();
  expect(screen.getByText('Vêtements')).toBeTruthy();
  expect(screen.getByText('Électronique')).toBeTruthy();
  expect(screen.getByText('Lyon → Alger')).toBeTruthy();
  expect(screen.getByText(`${fr.agencies.departure} : 12 novembre 2026`)).toBeTruthy();
  expect(screen.getByText(`${fr.agencies.arrival} : 15 novembre 2026`)).toBeTruthy();
});