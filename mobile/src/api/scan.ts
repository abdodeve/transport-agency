import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ApiError, apiFetch } from './client';
import type { Shipment } from './shipments';
import fr from '../i18n/fr';

export type ScanAction = 'pickup' | 'arrive' | 'deliver' | 'none';

export type ScanPreview = {
  action: ScanAction;
  shipment: Shipment;
  sender_verified: boolean;
};

export type ScanInput = {
  token: string;
  price?: string;
  weight_kg?: number;
  client_verified?: boolean;
};

const path = (token: string) => `/scan/${encodeURIComponent(token)}`;

export function useScanPreview(token: string | null) {
  return useQuery({
    queryKey: ['scan', token],
    queryFn: () => apiFetch<ScanPreview>(path(token as string)),
    enabled: token !== null,
    retry: false,
    gcTime: 0,
  });
}

export function useScanAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ token, ...body }: ScanInput) =>
      apiFetch<Shipment>(path(token), { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['shipments'] }),
  });
}

/** Maps an API error to a French message; never exposes the raw backend detail. */
export function scanErrorMessage(e: unknown): string {
  const t = fr.scan.errors;
  if (!(e instanceof ApiError)) return t.generic;
  switch (e.status) {
    case 404:
      return t.notFound;
    case 403:
      return t.wrongLocation;
    case 409:
      return t.conflict;
    case 422:
      return t.invalidInput;
    default:
      return t.generic;
  }
}
