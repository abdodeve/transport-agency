import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';

import NewShipment from '../app/(client)/new-shipment';
import fr from '../src/i18n/fr';

jest.mock('expo-router', () => ({ useLocalSearchParams: () => ({}) }));
jest.mock('react-native-qrcode-svg', () => {
  const { Text } = require('react-native');
  return {
    __esModule: true,
    default: ({ value }: { value: string }) => <Text testID="qr">{value}</Text>,
  };
});

const transSud = {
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

const nordExpress = {
  id: 2,
  name: 'Nord Express',
  accepted_products: [],
  locations: [
    { id: 4, city: 'Lille', address: '4 rue D' },
    { id: 5, city: 'Alger', address: '5 rue E' },
  ],
  routes: [
    {
      id: 12,
      origin_city: 'Lille',
      destination_city: 'Alger',
      departure_date: '2026-11-14',
      estimated_arrival_date: '2026-11-17',
    },
  ],
};

type Post = { ok: boolean; status: number; body: unknown };

function mockApi(post?: Post) {
  const fn = jest.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      return { ok: post!.ok, status: post!.status, json: async () => post!.body };
    }
    if (String(url).includes('origin_city=Lyon')) {
      return { ok: true, status: 200, json: async () => [transSud] };
    }
    return { ok: true, status: 200, json: async () => [transSud, nordExpress] };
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
  await screen.findByText(fr.shipment.destinationCity);
}

async function pickRoute() {
  await fireEvent.press(screen.getByText('Alger'));
  // origin city is a search input
  const originInput = screen.getByTestId('origin-city-input');
  await fireEvent.changeText(originInput, 'Lyo');
  await fireEvent.press(await screen.findByText('Lyon'));
  // agency is now a search input
  const agencyInput = screen.getByTestId('agency-input');
  await fireEvent.changeText(agencyInput, 'Trans');
  await fireEvent.press(await screen.findByText('Trans Sud'));
  await fireEvent.press(await screen.findByText('Lyon — 1 rue A'));
  await fireEvent.press(await screen.findByText('Alger — 2 rue B'));
  await fireEvent.press(await screen.findByText('12 novembre 2026'));
}

const created = {
  ok: true,
  status: 201,
  body: { id: 5, status: 'created', pickup_token: 'secret-token' },
};

test('destination cities list all served cities', async () => {
  mockApi();
  await open();
  expect(screen.getByText('Alger')).toBeTruthy();
  expect(screen.getByText('Oran')).toBeTruthy();
});

test('city search shows an autocomplete suggestion list', async () => {
  mockApi();
  await open();
  expect(screen.getByTestId('city-suggestions')).toBeTruthy();
});

test('typing filters the city suggestions', async () => {
  mockApi();
  await open();
  await fireEvent.changeText(screen.getByTestId('city-input'), 'ora');
  expect(screen.getByText('Oran')).toBeTruthy();
  expect(screen.queryByText('Alger')).toBeNull();
});

test('pressing a destination suggestion selects it and shows the city name', async () => {
  mockApi();
  await open();
  await fireEvent.press(screen.getByText('Alger'));
  expect(screen.getByText(fr.shipment.originCity)).toBeTruthy();
  // After selecting, the suggestions hide and the city name appears as a tappable label
  expect(screen.queryByTestId('city-suggestions')).toBeNull();
  expect(screen.getByText('Alger')).toBeTruthy();
});

test('no matching city shows the French empty message', async () => {
  mockApi();
  await open();
  await fireEvent.changeText(screen.getByTestId('city-input'), 'zzz');
  expect(screen.getByText('Aucune ville trouvée.')).toBeTruthy();
});

test('all origin cities are shown as suggestions regardless of destination', async () => {
  mockApi();
  await open();
  expect(screen.getByTestId('origin-city-suggestions')).toBeTruthy();
  expect(screen.getByText('Lyon')).toBeTruthy();
  expect(screen.getByText('Lille')).toBeTruthy();
  expect(screen.getByText('Paris')).toBeTruthy();
});

test('typing in origin city input filters the suggestions', async () => {
  mockApi();
  await open();
  const input = screen.getByTestId('origin-city-input');
  await fireEvent.changeText(input, 'ly');
  expect(screen.getByText('Lyon')).toBeTruthy();
  expect(screen.queryByText('Lille')).toBeNull();
  expect(screen.queryByText('Paris')).toBeNull();
});

test('pressing an origin city suggestion selects it and shows the city name', async () => {
  mockApi();
  await open();
  const input = screen.getByTestId('origin-city-input');
  await fireEvent.changeText(input, 'Lyo');
  await fireEvent.press(await screen.findByText('Lyon'));
  // After selecting origin, the input is replaced by the selected city name
  expect(screen.getByText(fr.shipment.originCity)).toBeTruthy();
  expect(screen.getByText('Lyon')).toBeTruthy();
  expect(screen.queryByTestId('origin-city-suggestions')).toBeNull();
});

test('no matching origin city shows the French empty message', async () => {
  mockApi();
  await open();
  const input = screen.getByTestId('origin-city-input');
  await fireEvent.changeText(input, 'zzz');
  expect(await screen.findByText(fr.shipment.noCityFound)).toBeTruthy();
});

test('all agencies are shown as suggestions regardless of route', async () => {
  mockApi();
  await open();
  expect(screen.getByTestId('agency-suggestions')).toBeTruthy();
  expect(screen.getByText('Trans Sud')).toBeTruthy();
  expect(screen.getByText('Nord Express')).toBeTruthy();
});

test('typing in agency input filters the suggestions', async () => {
  mockApi();
  await open();
  const input = screen.getByTestId('agency-input');
  await fireEvent.changeText(input, 'nord');
  expect(screen.getByText('Nord Express')).toBeTruthy();
  expect(screen.queryByText('Trans Sud')).toBeNull();
});

test('pressing an agency suggestion selects it and shows the agency name', async () => {
  mockApi();
  await open();
  const input = screen.getByTestId('agency-input');
  await fireEvent.changeText(input, 'Trans');
  await fireEvent.press(await screen.findByText('Trans Sud'));
  expect(screen.getByText('Trans Sud')).toBeTruthy();
  expect(screen.queryByTestId('agency-suggestions')).toBeNull();
});

test('no matching agency shows the French empty message', async () => {
  mockApi();
  await open();
  const input = screen.getByTestId('agency-input');
  await fireEvent.changeText(input, 'zzz');
  expect(await screen.findByText(fr.agencies.empty)).toBeTruthy();
});

test('pressing submit on an empty form lists every missing field and does not post', async () => {
  const fetchMock = mockApi(created);
  await open();
  await fireEvent.press(screen.getByText(fr.shipment.submit));

  const missing = [
    fr.shipment.agency,
    fr.shipment.originLocation,
    fr.shipment.destinationLocation,
    fr.shipment.departure,
    fr.shipment.recipientName,
    fr.shipment.recipientPhone,
  ].join(', ');
  expect(screen.getByRole('alert')).toHaveTextContent(
    `Champs manquants : ${missing}.`,
  );
  expect(posts(fetchMock)).toHaveLength(0);
});

test('a recipient name made of spaces counts as missing', async () => {
  const fetchMock = mockApi(created);
  await open();
  await pickRoute();
  await fireEvent.changeText(screen.getByPlaceholderText(fr.shipment.recipientName), '   ');
  await fireEvent.changeText(
    screen.getByPlaceholderText(fr.shipment.recipientPhone),
    '0612345678',
  );
  await fireEvent.press(screen.getByText(fr.shipment.submit));

  expect(screen.getByRole('alert')).toHaveTextContent(
    `Champs manquants : ${fr.shipment.recipientName}.`,
  );
  expect(posts(fetchMock)).toHaveLength(0);
});

test('the missing-field message disappears once the form is complete', async () => {
  const fetchMock = mockApi(created);
  await open();
  await fireEvent.press(screen.getByText(fr.shipment.submit));
  expect(screen.getByRole('alert')).toBeTruthy();

  await pickRoute();
  await fireEvent.changeText(screen.getByPlaceholderText(fr.shipment.recipientName), 'Sara');
  await fireEvent.changeText(
    screen.getByPlaceholderText(fr.shipment.recipientPhone),
    '0612345678',
  );
  await fireEvent.press(screen.getByText(fr.shipment.submit));

  await waitFor(() => expect(posts(fetchMock)).toHaveLength(1));
  expect(screen.queryByRole('alert')).toBeNull();
});

test('submit sends the same ShipmentCreate payload', async () => {
  const fetchMock = mockApi(created);
  await open();
  await pickRoute();
  await fireEvent.changeText(screen.getByPlaceholderText(fr.shipment.recipientName), 'Sara');
  await fireEvent.changeText(
    screen.getByPlaceholderText(fr.shipment.recipientPhone),
    '06 12 34 56 78',
  );
  await fireEvent.press(screen.getByText(fr.shipment.submit));
  await waitFor(() => expect(posts(fetchMock)).toHaveLength(1));
  expect(JSON.parse(String(posts(fetchMock)[0][1].body))).toEqual({
    origin_location_id: 1,
    destination_location_id: 2,
    route_id: 10,
    recipient_name: 'Sara',
    recipient_phone: '06 12 34 56 78',
  });
});

test('success screen renders QR with the pickup token', async () => {
  mockApi(created);
  await open();
  await pickRoute();
  await fireEvent.changeText(screen.getByPlaceholderText(fr.shipment.recipientName), 'Sara');
  await fireEvent.changeText(
    screen.getByPlaceholderText(fr.shipment.recipientPhone),
    '06 12 34 56 78',
  );
  await fireEvent.press(screen.getByText(fr.shipment.submit));
  const qr = await screen.findByTestId('qr');
  expect(qr.props.children).toBe('secret-token');
});
