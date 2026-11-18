import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { ErrorState, EmptyState, LoadingState } from '@/src/ui/StateViews';
import { StatusBadge } from '@/src/ui/StatusBadge';
import fr from '@/src/i18n/fr';

const STATUSES = ['created', 'picked_up', 'in_transit', 'available_at_agency', 'delivered', 'cancelled'] as const;

test.each(STATUSES)('StatusBadge shows the French label for %s', async (status) => {
  await render(<StatusBadge status={status} />);
  expect(screen.getByText(fr.shipments.status[status])).toBeTruthy();
  expect(screen.getByLabelText(`${fr.shipments.statusLabel} : ${fr.shipments.status[status]}`)).toBeTruthy();
});

test('LoadingState announces the message', async () => {
  await render(<LoadingState message="Chargement…" />);
  expect(screen.getByText('Chargement…')).toBeTruthy();
});

test('EmptyState shows its message', async () => {
  await render(<EmptyState message="Rien ici" />);
  expect(screen.getByText('Rien ici')).toBeTruthy();
});

test('ErrorState shows message and retry action', async () => {
  const onRetry = jest.fn();
  await render(<ErrorState message="Oups" onRetry={onRetry} />);
  expect(screen.getByText('Oups')).toBeTruthy();
  await fireEvent.press(screen.getByText(fr.common.retry));
  expect(onRetry).toHaveBeenCalledTimes(1);
});
