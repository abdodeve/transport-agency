import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';

import NewShipment from '../app/(client)/new-shipment';
import fr from '../src/i18n/fr';

jest.mock('expo-router', () => ({ useLocalSearchParams: () => ({ agencyId: '1' }) }));
jest.mock('react-native-qrcode-svg', () => {
  const { Text } = require('react-native');
  return {
    __esModule: true,
    default: ({ value }: { value: string }) => <Text testID="qr">{value}</Text>,
  };
});

const agency = {
  id: 1,
  name: 'Trans Sud',
  accepted_products: [],
  locations: [
    { id: 1, city: 'Lyon', address: '1 rue A' },
    { id: 2, city: 'Alger', address: '2 rue B' },
    { id: 3, city: 'Oran', address: '3 rue C' },
  ],
  routes: [
    {
      id: 10,
      origin_city: 'Lyon',
      destination_city: 'Alger',
      departure_date: '2026-11-12',
      estimated_arrival_date: '2026-11-15',
    },
    {
      id: 11,
      origin_city: 'Paris',
      destination_city: 'Oran',
      departure_date: '2026-11-13',
      estimated_arrival_date: '2026-11-16',
    },
  ],
};

type Post = { ok: boolean; status: number; body: unknown };

function mockApi(post?: Post) {
  const fn = jest.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      return { ok: post!.ok, status: post!.status, json: async () => post!.body };
    }
    return { ok: true, status: 200, json: async () => agency };
  });
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
}

const posts = (fn: jest.Mock) => fn.mock.calls.filter(([, i]) => i?.method === 'POST');

async function open() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={client}>
      <NewShipment />
    </QueryClientProvider>,
  );
  await screen.findByText(fr.shipment.originCity);
}

async function pickRoute() {
  await fireEvent.press(screen.getByText('Lyon'));
  await fireEvent.press(screen.getByText('Lyon — 1 rue A'));
  await fireEvent.press(screen.getByText('Alger'));
  await fireEvent.press(screen.getByText('Alger — 2 rue B'));
  await fireEvent.press(screen.getByText('12 novembre 2026'));
}

const created = { ok: true, status: 201, body: { id: 5, status: 'created', pickup_token: 'secret-token' } };

test("destination cities are limited to the chosen agency's routes", async () => {
  mockApi();
  await open();
  await fireEvent.press(screen.getByText('Lyon'));
  expect(screen.getByText('Alger')).toBeTruthy();
  expect(screen.queryByText('Oran')).toBeNull();
});

test('submit is disabled until recipient name and phone are filled', async () => {
  const fetchMock = mockApi(created);
  await open();
  await pickRoute();
  const submit = () => screen.getByText(fr.shipment.submit);
  const name = () => screen.getByPlaceholderText(fr.shipment.recipientName);
  const phone = () => screen.getByPlaceholderText(fr.shipment.recipientPhone);

  // neither field filled
  expect(submit()).toBeDisabled();
  await fireEvent.press(submit());
  // name only
  await fireEvent.changeText(name(), 'Sara');
  expect(submit()).toBeDisabled();
  await fireEvent.press(submit());
  // phone only (name cleared)
  await fireEvent.changeText(name(), '  ');
  await fireEvent.changeText(phone(), '0612345678');
  expect(submit()).toBeDisabled();
  await fireEvent.press(submit());
  expect(posts(fetchMock)).toHaveLength(0);
  // both filled
  await fireEvent.changeText(name(), 'Sara');
  expect(submit()).toBeEnabled();
  await fireEvent.press(submit());
  await waitFor(() => expect(posts(fetchMock)).toHaveLength(1));
});

test('success screen renders QR with the pickup token', async () => {
  const fetchMock = mockApi(created);
  await open();
  await pickRoute();
  await fireEvent.changeText(screen.getByPlaceholderText(fr.shipment.recipientName), 'Sara');
  await fireEvent.changeText(screen.getByPlaceholderText(fr.shipment.recipientPhone), '06 12 34 56 78');
  await fireEvent.press(screen.getByText(fr.shipment.submit));
  const qr = await screen.findByTestId('qr');
  expect(qr.props.children).toBe('secret-token');
  expect(JSON.parse(String(posts(fetchMock)[0][1].body))).toEqual({
    origin_location_id: 1,
    destination_location_id: 2,
    route_id: 10,
    recipient_name: 'Sara',
    recipient_phone: '06 12 34 56 78',
  });
});

test('422 errors are shown in French, not as raw detail', async () => {
  mockApi({ ok: false, status: 422, body: { detail: 'Invalid recipient phone' } });
  await open();
  await pickRoute();
  await fireEvent.changeText(screen.getByPlaceholderText(fr.shipment.recipientName), 'Sara');
  await fireEvent.changeText(screen.getByPlaceholderText(fr.shipment.recipientPhone), 'abc');
  await fireEvent.press(screen.getByText(fr.shipment.submit));
  expect(await screen.findByText(fr.shipment.errors.invalidRecipientPhone)).toBeTruthy();
  expect(screen.queryByText('Invalid recipient phone')).toBeNull();
});
