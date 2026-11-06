import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';
import { Linking } from 'react-native';

import ProHome from '../app/(pro)/index';
import Scan from '../app/(pro)/scan';
import fr from '../src/i18n/fr';

let mockPermission: { granted: boolean; canAskAgain?: boolean } | null = { granted: true };
const mockRequestPermission = jest.fn(async () => ({ granted: true }));
jest.mock('expo-camera', () => {
  const { Pressable, Text } = require('react-native');
  return {
    CameraView: ({ onBarcodeScanned }: { onBarcodeScanned?: (e: { data: string }) => void }) => (
      <Pressable testID="camera" onPress={() => onBarcodeScanned?.({ data: 'tok-1' })}>
        <Text>camera</Text>
      </Pressable>
    ),
    useCameraPermissions: () => [mockPermission, mockRequestPermission],
  };
});
jest.mock('expo-router', () => ({
  Link: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
const mockSignOut = jest.fn();
jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => ({ user: { id: 3, role: 'pro' }, signOut: mockSignOut }),
}));

const shipment = {
  id: 1,
  sender_id: 7,
  recipient_name: 'Sara',
  recipient_phone: '+33612345678',
  recipient_email: null,
  origin_location_id: 1,
  destination_location_id: 2,
  route_id: 10,
  status: 'created',
  price: null,
  weight_kg: null,
  created_at: '2026-11-05T10:00:00',
};

type Route = { status?: number; body: unknown };

function mockApi(routes: Record<string, Route>, postGate?: Promise<void>) {
  const fn = jest.fn(async (url: string, init?: RequestInit) => {
    const key = `${init?.method ?? 'GET'} ${url}`;
    const hit = Object.entries(routes).find(([k]) => key.endsWith(k));
    if (init?.method === 'POST' && postGate) await postGate;
    const status = hit ? (hit[1].status ?? 200) : 404;
    return { ok: status < 400, status, json: async () => hit?.[1].body };
  });
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
}

function wrap(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

const preview = (action: string, sender_verified = false): Route => ({
  body: { action, shipment, sender_verified },
});

beforeEach(() => {
  mockPermission = { granted: true };
  mockRequestPermission.mockClear();
  mockSignOut.mockClear();
});

test('camera permission denied shows French message and a retry button', async () => {
  mockPermission = { granted: false };
  await wrap(<Scan />);
  expect(screen.getByText(fr.scan.permissionDenied)).toBeTruthy();
  await fireEvent.press(screen.getByText(fr.scan.retry));
  expect(mockRequestPermission).toHaveBeenCalled();
});

test('permission denied and canAskAgain true: retry requests permission', async () => {
  const open = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
  mockPermission = { granted: false, canAskAgain: true };
  await wrap(<Scan />);
  await fireEvent.press(screen.getByText(fr.scan.retry));
  expect(mockRequestPermission).toHaveBeenCalled();
  expect(open).not.toHaveBeenCalled();
});

test('permission denied and canAskAgain false: opens settings instead', async () => {
  const open = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
  mockPermission = { granted: false, canAskAgain: false };
  await wrap(<Scan />);
  expect(screen.getByText(fr.scan.openSettingsHint)).toBeTruthy();
  await fireEvent.press(screen.getByText(fr.scan.retry));
  expect(open).toHaveBeenCalledTimes(1);
  expect(mockRequestPermission).not.toHaveBeenCalled();
});

test('permission still loading shows French loading text and no retry button', async () => {
  mockPermission = null;
  await wrap(<Scan />);
  expect(screen.getByText(fr.scan.permissionLoading)).toBeTruthy();
  expect(screen.queryByText(fr.scan.retry)).toBeNull();
});

test('only the first scan is taken until scanning again', async () => {
  const fetchMock = mockApi({ 'GET /scan/tok-1': preview('arrive') });
  await wrap(<Scan />);
  const cam = screen.getByTestId('camera');
  await fireEvent.press(cam);
  await fireEvent.press(cam);
  await screen.findByText(fr.scan.confirmArrive);
  expect(fetchMock.mock.calls.filter(([, i]) => !i?.method)).toHaveLength(1);
});

test('pickup confirm button is disabled until price and kg are filled', async () => {
  mockApi({ 'GET /scan/tok-1': preview('pickup', true) });
  await wrap(<Scan />);
  await fireEvent.press(screen.getByTestId('camera'));
  const price = await screen.findByPlaceholderText(fr.scan.price);
  const btn = () => screen.getByText(fr.scan.confirmPickup);
  const disabled = () => btn().parent?.props.accessibilityState?.disabled;
  expect(disabled()).toBe(true);
  await fireEvent.changeText(price, '10');
  expect(disabled()).toBe(true);
  await fireEvent.changeText(screen.getByPlaceholderText(fr.scan.weight), '2');
  expect(disabled()).toBeFalsy();
});

test('scanned pickup token shows price and kg form and posts the values', async () => {
  const fetchMock = mockApi({
    'GET /scan/tok-1': preview('pickup'),
    'POST /scan/tok-1': { body: { ...shipment, status: 'picked_up' } },
  });
  await wrap(<Scan />);
  await fireEvent.press(screen.getByTestId('camera'));
  const price = await screen.findByPlaceholderText(fr.scan.price);
  const kg = screen.getByPlaceholderText(fr.scan.weight);
  expect(screen.getByText(fr.scan.clientVerified)).toBeTruthy();
  await fireEvent.changeText(price, '25,50');
  await fireEvent.changeText(kg, '3.2');
  await fireEvent.press(screen.getByText(fr.scan.clientVerified));
  await fireEvent.press(screen.getByText(fr.scan.confirmPickup));
  expect(await screen.findByText(fr.scan.done)).toBeTruthy();
  const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')!;
  expect(JSON.parse(post[1]!.body as string)).toEqual({
    price: '25.50',
    weight_kg: 3.2,
    client_verified: true,
  });
});

test('verified checkbox hidden when sender already verified', async () => {
  mockApi({ 'GET /scan/tok-1': preview('pickup', true) });
  await wrap(<Scan />);
  await fireEvent.press(screen.getByTestId('camera'));
  expect(await screen.findByPlaceholderText(fr.scan.price)).toBeTruthy();
  expect(screen.queryByText(fr.scan.clientVerified)).toBeNull();
});

test('arrive action shows confirm button only', async () => {
  mockApi({ 'GET /scan/tok-1': preview('arrive') });
  await wrap(<Scan />);
  await fireEvent.press(screen.getByTestId('camera'));
  expect(await screen.findByText(fr.scan.confirmArrive)).toBeTruthy();
  expect(screen.queryByPlaceholderText(fr.scan.price)).toBeNull();
  expect(screen.queryByPlaceholderText(fr.scan.weight)).toBeNull();
  expect(screen.queryByText(fr.scan.clientVerified)).toBeNull();
});

test('confirm button is disabled while the mutation is pending (single POST)', async () => {
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => (release = r));
  const fetchMock = mockApi(
    {
      'GET /scan/tok-1': preview('deliver'),
      'POST /scan/tok-1': { body: { ...shipment, status: 'delivered' } },
    },
    gate,
  );
  await wrap(<Scan />);
  await fireEvent.press(screen.getByTestId('camera'));
  await fireEvent.press(await screen.findByText(fr.scan.confirmDeliver));
  await fireEvent.press(await screen.findByText(fr.scan.sending));
  const posts = fetchMock.mock.calls.filter(([, i]) => i?.method === 'POST');
  expect(posts).toHaveLength(1);
  release();
  expect(await screen.findByText(fr.scan.done)).toBeTruthy();
});

test('404 on unknown token shows French error and allows rescanning', async () => {
  mockApi({ 'GET /scan/tok-1': { status: 404, body: { detail: 'Unknown token' } } });
  await wrap(<Scan />);
  await fireEvent.press(screen.getByTestId('camera'));
  expect(await screen.findByText(fr.scan.errors.notFound)).toBeTruthy();
  expect(screen.queryByText('Unknown token')).toBeNull();
  await fireEvent.press(screen.getByText(fr.scan.scanAgain));
  expect(await screen.findByTestId('camera')).toBeTruthy();
});

test.each([
  [422, 'price and weight_kg are required for pickup', fr.scan.errors.invalidInput],
  [403, 'Wrong location', fr.scan.errors.wrongLocation],
  [409, 'Nothing to do for this shipment', fr.scan.errors.conflict],
  [404, 'Unknown token', fr.scan.errors.notFound],
])('POST error %s is shown in French', async (status, detail, message) => {
  mockApi({
    'GET /scan/tok-1': preview('arrive'),
    'POST /scan/tok-1': { status, body: { detail } },
  });
  await wrap(<Scan />);
  await fireEvent.press(screen.getByTestId('camera'));
  await fireEvent.press(await screen.findByText(fr.scan.confirmArrive));
  expect(await screen.findByText(message)).toBeTruthy();
  expect(screen.queryByText(detail)).toBeNull();
});

test('pro home lists location shipments with French status, scan link and sign out', async () => {
  mockApi({
    'GET /shipments?role=sent': {
      body: [shipment, { ...shipment, id: 2, status: 'in_transit', recipient_name: 'Luc' }],
    },
  });
  await wrap(<ProHome />);
  expect(await screen.findByText(fr.shipments.status.created)).toBeTruthy();
  expect(screen.getByText(fr.shipments.status.in_transit)).toBeTruthy();
  expect(screen.getByText(fr.scan.openScanner)).toBeTruthy();
  await fireEvent.press(screen.getByText(fr.home.signOut));
  await waitFor(() => expect(mockSignOut).toHaveBeenCalled());
});
