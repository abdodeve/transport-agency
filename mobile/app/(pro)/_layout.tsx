import { Stack } from 'expo-router';

import fr from '../../src/i18n/fr';
import { brand } from '../../src/ui/theme';

export default function ProLayout() {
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
      <Stack.Screen name="scan" options={{ title: fr.nav.scan }} />
    </Stack>
  );
}
