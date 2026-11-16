import { useQuery } from '@tanstack/react-query';

import { apiFetch } from './client';

export type Location = { id: number; city: string; address: string };
export type AgencyRoute = {
  id: number;
  origin_city: string;
  destination_city: string;
  departure_date: string;
  estimated_arrival_date: string;
};
export type Agency = {
  id: number;
  name: string;
  accepted_products: string[];
  locations: Location[];
  routes: AgencyRoute[];
};

export function useAgencies(q: string) {
  const term = q.trim();
  return useQuery({
    queryKey: ['agencies', term],
    queryFn: () =>
      apiFetch<Agency[]>(term ? `/agencies?q=${encodeURIComponent(term)}` : '/agencies'),
  });
}

export function useAgency(id: number) {
  return useQuery({
    queryKey: ['agency', id],
    queryFn: () => apiFetch<Agency>(`/agencies/${id}`),
  });
}

export function useAgenciesByRoute(originCity: string, destinationCity: string) {
  return useQuery({
    queryKey: ['agencies', 'route', originCity, destinationCity],
    queryFn: () =>
      apiFetch<Agency[]>(
        `/agencies?origin_city=${encodeURIComponent(originCity)}&destination_city=${encodeURIComponent(destinationCity)}`,
      ),
    enabled: originCity !== '' && destinationCity !== '',
  });
}

export function useAgenciesByCity(city: string) {
  return useQuery({
    queryKey: ['agencies', city],
    queryFn: () => apiFetch<Agency[]>(`/agencies?city=${encodeURIComponent(city)}`),
    enabled: city !== '',
  });
}
