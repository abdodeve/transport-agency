import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ApiError, apiFetch } from './client';
import fr from '../i18n/fr';

export type ShipmentCreateInput = {
  origin_location_id: number;
  destination_location_id: number;
  route_id: number;
  recipient_name: string;
  recipient_phone: string;
  recipient_email?: string;
};

export type CreatedShipment = { id: number; status: string; pickup_token: string };

export function useCreateShipment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ShipmentCreateInput) =>
      apiFetch<CreatedShipment>('/shipments', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['shipments'] }),
  });
}

/** Maps an API error to a French message; never exposes the raw backend detail. */
export function shipmentErrorMessage(e: unknown): string {
  const t = fr.shipment.errors;
  if (!(e instanceof ApiError) || e.status !== 422) return t.generic;
  if (e.detail.startsWith('Phone number required')) return t.phoneRequired;
  if (e.detail === 'Invalid recipient phone') return t.invalidRecipientPhone;
  if (e.detail === 'Departure date is in the past') return t.pastDeparture;
  if (
    e.detail === 'Unknown route or location' ||
    e.detail === "Locations must belong to the route's agency" ||
    e.detail === 'Location cities do not match the route'
  ) {
    return t.invalidRoute;
  }
  return t.invalidInput;
}

export type ShipmentStatus =
  | 'created'
  | 'picked_up'
  | 'in_transit'
  | 'available_at_agency'
  | 'delivered'
  | 'cancelled';

export type Shipment = {
  id: number;
  sender_id: number;
  recipient_name: string;
  recipient_phone: string;
  recipient_email: string | null;
  origin_location_id: number;
  destination_location_id: number;
  route_id: number;
  status: ShipmentStatus;
  price: string | null;
  weight_kg: number | null;
  created_at: string;
  /** Present only for the sender. */
  pickup_token?: string;
  /** Present only for the recipient, once the parcel is available. */
  handover_token?: string;
};

export function useShipments(role: 'sent' | 'incoming') {
  return useQuery({
    queryKey: ['shipments', role],
    queryFn: () => apiFetch<Shipment[]>(`/shipments?role=${role}`),
  });
}

export function useShipment(id: number) {
  return useQuery({
    queryKey: ['shipment', id],
    queryFn: () => apiFetch<Shipment>(`/shipments/${id}`),
  });
}

export function useCancelShipment(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<Shipment>(`/shipments/${id}/cancel`, { method: 'POST' }),
    onSuccess: (data) => {
      qc.setQueryData(['shipment', id], data);
      qc.invalidateQueries({ queryKey: ['shipments'] });
    },
    // e.g. a 409 means the status changed meanwhile: refetch so the screen is not stale
    onError: () => {
      qc.invalidateQueries({ queryKey: ['shipment', id] });
      qc.invalidateQueries({ queryKey: ['shipments'] });
    },
  });
}
