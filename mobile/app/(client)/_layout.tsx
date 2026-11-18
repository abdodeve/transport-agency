import { Stack } from 'expo-router';

import fr from '../../src/i18n/fr';
import { brand } from '../../src/ui/theme';

export default function ClientLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: brand.primary },
        headerTintColor: brand.onPrimary,
        headerTitleStyle: { fontWeight: '600' },
        headerBackTitle: fr.common.back,
        contentStyle: { backgroundColor: brand.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="shipments" options={{ title: fr.nav.myShipments }} />
      <Stack.Screen name="new-shipment" options={{ title: fr.shipment.newShipment }} />
      <Stack.Screen name="agency/[id]" options={{ title: fr.shipment.agency }} />
      <Stack.Screen name="shipment/[id]" options={{ title: fr.nav.shipment }} />
    </Stack>
  );
}
