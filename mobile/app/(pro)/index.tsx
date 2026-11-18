import { Link } from 'expo-router';
import { FlatList, View } from 'react-native';

import { useShipments } from '../../src/api/shipments';
import { useAuth } from '../../src/auth/AuthContext';
import { Button } from '../../src/auth/AuthForm';
import { Card } from '../../src/components/ui/card';
import { Pressable } from '../../src/components/ui/pressable';
import { Text } from '../../src/components/ui/text';
import { VStack } from '../../src/components/ui/vstack';
import fr from '../../src/i18n/fr';
import { Screen } from '../../src/ui/Screen';
import { EmptyState, ErrorState, LoadingState } from '../../src/ui/StateViews';
import { StatusBadge } from '../../src/ui/StatusBadge';

export default function ProHome() {
  const { signOut } = useAuth();
  // For a pro, the API returns the shipments of their location whatever the role.
  const { data, isLoading, isError, refetch } = useShipments('sent');
  const t = fr.shipments;

  return (
    <Screen title={fr.scan.homeTitle} scroll={false} edges={['top', 'bottom']}>
      <Link href="/scan" asChild>
        <Pressable
          accessibilityRole="link"
          className="mb-4 min-h-14 items-center justify-center rounded-md bg-primary px-4 data-[active=true]:opacity-90"
        >
          <Text size="lg" className="font-semibold text-primary-foreground">
            {fr.scan.openScanner}
          </Text>
        </Pressable>
      </Link>
      {isLoading && <LoadingState message={t.loading} />}
      {isError && <ErrorState message={t.error} onRetry={() => refetch()} />}
      {data && data.length === 0 && <EmptyState message={fr.scan.empty} />}
      <FlatList
        data={data ?? []}
        keyExtractor={(s) => String(s.id)}
        ItemSeparatorComponent={() => <View className="h-3" />}
        ListFooterComponent={
          <View className="py-6">
            <Button label={fr.home.signOut} onPress={signOut} variant="outline" />
          </View>
        }
        renderItem={({ item }) => (
          <Card>
            <VStack space="sm">
              <Text size="lg" className="font-semibold">{`${t.recipient} : ${item.recipient_name}`}</Text>
              <StatusBadge status={item.status} />
            </VStack>
          </Card>
        )}
      />
    </Screen>
  );
}
