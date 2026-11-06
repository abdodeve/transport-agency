import fr from './fr';

/** Formats an ISO date (YYYY-MM-DD) as "12 novembre 2026". */
export function formatDateFr(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${fr.agencies.months[month - 1]} ${year}`;
}
