import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';

import ShipmentDetail from '../app/(client)/shipment/[id]';
import Shipments from '../app/(client)/shipments';
import { useCreateShipment } from '../src/api/shipments';
import fr from '../src/i18n/fr';

let mockParams: Record<string, string> = { id: '1' };
jest.mock('expo-router', () => {
  const { Text } = require('react-native');
  return {
    useLocalSearchParams: () => mockParams,
    Link: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});
jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => ({ user: { id: 7, role: 'client' } }),
}));
jest.mock('react-native-qrcode-svg', () => {
  const { Text } = require('react-native');
  return {
    __esModule: true,
    default: ({ value }: { value: string }) => <Text testID="qr">{value}</Text>,
  };
});

const base = {
  sender_id: 7,
  recipient_phone: '+33612345678',
  recipient_email: null,
  origin_location_id: 1,
  destination_location_id: 2,
  route_id: 10,
  price: null,
  weight_kg: null,
  created_at: '2026-11-05T10:00:00',
};
const mk = (id: number, status: string, recipient_name: string, extra = {}) => ({
  ...base,
  id,
  status,
  recipient_name,
  ...extra,
});

function mockApi(routes: Record<string, unknown>) {
  const fn = jest.fn(async (url: string, init?: RequestInit) => {
    const key = `${init?.method ?? 'GET'} ${url}`;
    const hit = Object.entries(routes).find(([k]) => key.endsWith(k));
    return { ok: !!hit, status: hit ? 200 : 404, json: async () => hit?.[1] };
  });
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
}

function wrap(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

test('sent and incoming tabs list the right shipments', async () => {
  mockApi({
    'GET /shipments?role=sent': [mk(1, 'created', 'Sara')],
    'GET /shipments?role=incoming': [mk(2, 'in_transit', 'Moi', { sender_id: 9 })],
  });
  await wrap(<Shipments />);
  expect(await screen.findByText(/Sara/)).toBeTruthy();
  expect(screen.queryByText(/Moi/)).toBeNull();
  await fireEvent.press(screen.getByText(fr.shipments.incomingTab));
  expect(await screen.findByText(fr.shipments.status.in_transit)).toBeTruthy();
  expect(screen.queryByText(/Sara/)).toBeNull();
});

test('each status shows its French label', async () => {
  const statuses = ['created', 'picked_up', 'in_transit', 'available_at_agency', 'delivered', 'cancelled'];
  mockApi({ 'GET /shipments?role=sent': statuses.map((s, i) => mk(i + 1, s, `N${i}`)) });
  await wrap(<Shipments />);
  for (const s of statuses) {
    const label = fr.shipments.status[s as keyof typeof fr.shipments.status];
    expect(label).toBeTruthy();
    expect(await screen.findByText(label)).toBeTruthy();
  }
});

test('incoming shipment with handover_token shows QR', async () => {
  mockParams = { id: '2' };
  mockApi({
    'GET /shipments/2': mk(2, 'available_at_agency', 'Moi', { sender_id: 9, handover_token: 'handover-xyz' }),
  });
  await wrap(<ShipmentDetail />);
  const qr = await screen.findByTestId('qr');
  expect(qr.props.children).toBe('handover-xyz');
});

test('incoming shipment without handover_token shows no QR', async () => {
  mockParams = { id: '2' };
  mockApi({ 'GET /shipments/2': mk(2, 'in_transit', 'Moi', { sender_id: 9 }) });
  await wrap(<ShipmentDetail />);
  expect(await screen.findByText(fr.shipments.status.in_transit)).toBeTruthy();
  expect(screen.queryByTestId('qr')).toBeNull();
});

test('sender can cancel only in created status', async () => {
  mockParams = { id: '1' };
  const fetchMock = mockApi({
    'GET /shipments/1': mk(1, 'created', 'Sara', { pickup_token: 'p' }),
    'POST /shipments/1/cancel': mk(1, 'cancelled', 'Sara'),
  });
  const view = await wrap(<ShipmentDetail />);
  const btn = await screen.findByText(fr.shipments.cancel);
  await fireEvent.press(btn);
  await waitFor(() =>
    expect(fetchMock.mock.calls.some(([u, i]) => u.endsWith('/shipments/1/cancel') && i?.method === 'POST')).toBe(true),
  );
  await view.unmount();

  for (const status of ['picked_up', 'in_transit', 'available_at_agency', 'delivered', 'cancelled']) {
    mockApi({ 'GET /shipments/1': mk(1, status, 'Sara') });
    const v = await wrap(<ShipmentDetail />);
    expect(await screen.findByText(fr.shipments.status[status as keyof typeof fr.shipments.status])).toBeTruthy();
    expect(screen.queryByText(fr.shipments.cancel)).toBeNull();
    await v.unmount();
  }
});

test('recipient viewing a created shipment sees no cancel button', async () => {
  mockParams = { id: '3' };
  mockApi({ 'GET /shipments/3': mk(3, 'created', 'Moi', { sender_id: 9 }) });
  await wrap(<ShipmentDetail />);
  expect(await screen.findByText(fr.shipments.status.created)).toBeTruthy();
  expect(screen.queryByText(fr.shipments.cancel)).toBeNull();
});

test('sender who is also the recipient sees the QR once available', async () => {
  mockParams = { id: '4' };
  mockApi({
    'GET /shipments/4': mk(4, 'available_at_agency', 'Moi', { sender_id: 7, handover_token: 'self-token' }),
  });
  await wrap(<ShipmentDetail />);
  expect((await screen.findByTestId('qr')).props.children).toBe('self-token');
});

test('sender who is also the recipient can cancel in created status', async () => {
  mockParams = { id: '5' };
  mockApi({ 'GET /shipments/5': mk(5, 'created', 'Moi', { sender_id: 7, pickup_token: 'p' }) });
  await wrap(<ShipmentDetail />);
  expect(await screen.findByText(fr.shipments.cancel)).toBeTruthy();
});

test('a failed cancel refetches the shipment so the status is not stale', async () => {
  mockParams = { id: '6' };
  let status = 'created';
  const fn = jest.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      status = 'picked_up';
      return { ok: false, status: 409, json: async () => ({ detail: 'Invalid transition' }) };
    }
    return { ok: true, status: 200, json: async () => mk(6, status, 'Sara', { pickup_token: 'p' }) };
  });
  globalThis.fetch = fn as unknown as typeof fetch;
  await wrap(<ShipmentDetail />);
  await fireEvent.press(await screen.findByText(fr.shipments.cancel));
  expect(await screen.findByText(fr.shipments.status.picked_up)).toBeTruthy();
  expect(screen.queryByText(fr.shipments.cancel)).toBeNull();
});

test('sender sees the pickup QR while the shipment is created', async () => {
  mockParams = { id: '7' };
  mockApi({ 'GET /shipments/7': mk(7, 'created', 'Sara', { pickup_token: 'pickup-abc' }) });
  await wrap(<ShipmentDetail />);
  expect((await screen.findByTestId('qr')).props.children).toBe('pickup-abc');
  expect(screen.getByText(fr.shipments.pickupTitle)).toBeTruthy();
});

test('no pickup QR when the token is absent or the status is not created', async () => {
  mockParams = { id: '8' };
  mockApi({ 'GET /shipments/8': mk(8, 'created', 'Moi', { sender_id: 9 }) });
  const v = await wrap(<ShipmentDetail />);
  expect(await screen.findByText(fr.shipments.status.created)).toBeTruthy();
  expect(screen.queryByTestId('qr')).toBeNull();
  await v.unmount();

  mockApi({ 'GET /shipments/8': mk(8, 'picked_up', 'Sara', { pickup_token: 'pickup-abc' }) });
  await wrap(<ShipmentDetail />);
  expect(await screen.findByText(fr.shipments.status.picked_up)).toBeTruthy();
  expect(screen.queryByTestId('qr')).toBeNull();
});

test('incoming rows do not show the viewer as recipient and show the date instead', async () => {
  mockApi({
    'GET /shipments?role=sent': [],
    'GET /shipments?role=incoming': [
      mk(2, 'in_transit', 'Moi', { sender_id: 9, created_at: '2026-11-05T10:00:00' }),
    ],
  });
  await wrap(<Shipments />);
  await fireEvent.press(screen.getByText(fr.shipments.incomingTab));
  expect(await screen.findByText(fr.shipments.status.in_transit)).toBeTruthy();
  expect(screen.queryByText(/Moi/)).toBeNull();
  expect(screen.getByText(`${fr.shipments.sentOn} 5 novembre 2026`)).toBeTruthy();
});

test('creating a shipment invalidates cached shipment lists', async () => {
  mockApi({
    'GET /shipments?role=sent': [],
    'POST /shipments': { id: 1, status: 'created', pickup_token: 'p' },
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(['shipments', 'sent'], []);
  function Probe() {
    const m = useCreateShipment();
    return <Text onPress={() => m.mutate({} as never)}>go</Text>;
  }
  await render(
    <QueryClientProvider client={client}>
      <Probe />
    </QueryClientProvider>,
  );
  await fireEvent.press(screen.getByText('go'));
  await waitFor(() => expect(client.getQueryState(['shipments', 'sent'])?.isInvalidated).toBe(true));
});
