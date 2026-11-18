import React from 'react';

import { Badge, BadgeText } from '../components/ui/badge';
import fr from '../i18n/fr';

export type ShipmentStatus = keyof typeof fr.shipments.status;

/** Colour + glyph + label: the status never relies on colour alone. */
const STYLE: Record<ShipmentStatus, { glyph: string; box: string; text: string }> = {
  created: { glyph: '○', box: 'bg-muted', text: 'text-foreground' },
  picked_up: { glyph: '◔', box: 'bg-info-soft', text: 'text-info' },
  in_transit: { glyph: '➜', box: 'bg-info-soft', text: 'text-info' },
  available_at_agency: { glyph: '◉', box: 'bg-warning-soft', text: 'text-warning' },
  delivered: { glyph: '✓', box: 'bg-success-soft', text: 'text-success' },
  cancelled: { glyph: '✕', box: 'bg-muted', text: 'text-destructive' },
};

export function StatusBadge({ status }: { status: ShipmentStatus }) {
  const label = fr.shipments.status[status];
  const s = STYLE[status];
  return (
    <Badge
      variant="outline"
      className={`self-start border-0 px-2.5 py-1 ${s.box}`}
      accessible
      accessibilityLabel={`${fr.shipments.statusLabel} : ${label}`}
    >
      <BadgeText className={`mr-1.5 ${s.text}`} accessibilityElementsHidden importantForAccessibility="no">
        {s.glyph}
      </BadgeText>
      <BadgeText className={`normal-case ${s.text}`}>{label}</BadgeText>
    </Badge>
  );
}
