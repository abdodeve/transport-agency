import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { SafeAreaListener } from 'react-native-safe-area-context';
import { Uniwind } from 'uniwind';

import '../global.css';
import { GluestackUIProvider } from '../src/components/ui/gluestack-ui-provider';
import { queryClient } from '../src/api/queryClient';
import { AuthProvider } from '../src/auth/AuthContext';
import { AuthGate } from '../src/auth/AuthGate';

export default function RootLayout() {
  return (
    <SafeAreaListener onChange={({ insets }) => Uniwind.updateInsets(insets)}>
      <GluestackUIProvider mode="light">
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <AuthGate>
              <Stack screenOptions={{ headerShown: false }} />
            </AuthGate>
          </AuthProvider>
        </QueryClientProvider>
      </GluestackUIProvider>
    </SafeAreaListener>
  );
}
