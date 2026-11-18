import { Link } from 'expo-router';
import { useState } from 'react';
import { FlatList, View } from 'react-native';

import { useShipments } from '../../src/api/shipments';
import { Card } from '../../src/components/ui/card';
import { HStack } from '../../src/components/ui/hstack';
import { Pressable } from '../../src/components/ui/pressable';
import { Text } from '../../src/components/ui/text';
import { VStack } from '../../src/components/ui/vstack';
import { formatDateFr } from '../../src/i18n/date';
import fr from '../../src/i18n/fr';
import { Screen } from '../../src/ui/Screen';
import { EmptyState, ErrorState, LoadingState } from '../../src/ui/StateViews';
import { StatusBadge } from '../../src/ui/StatusBadge';

type Role = 'sent' | 'incoming';

export default function Shipments() {
  const [role, setRole] = useState<Role>('sent');
  const { data, isLoading, isError, refetch } = useShipments(role);
  const t = fr.shipments;

  return (
    <Screen scroll={false}>
      <HStack accessibilityRole="tablist" className="mb-4 rounded-xl bg-muted p-1">
        {(['sent', 'incoming'] as const).map((r) => {
          const active = role === r;
          return (
            <Pressable
              key={r}
              onPress={() => setRole(r)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              className={`min-h-11 flex-1 items-center justify-center rounded-lg ${
                active ? 'bg-card shadow-sm' : 'data-[active=true]:bg-card/60'
              }`}
            >
              <Text className={active ? 'font-bold text-primary' : 'font-medium text-muted-foreground'}>
                {r === 'sent' ? t.sentTab : t.incomingTab}
              </Text>
            </Pressable>
          );
        })}
      </HStack>
      {isLoading && <LoadingState message={t.loading} />}
      {isError && <ErrorState message={t.error} onRetry={() => refetch()} />}
      {data && data.length === 0 && <EmptyState message={role === 'sent' ? t.emptySent : t.emptyIncoming} />}
      <FlatList
        data={data ?? []}
        keyExtractor={(s) => String(s.id)}
        contentContainerClassName="pb-8"
        ItemSeparatorComponent={() => <View className="h-3" />}
        renderItem={({ item }) => (
          <Link href={{ pathname: '/shipment/[id]', params: { id: item.id } }} asChild>
            <Pressable accessibilityRole="link" className="data-[active=true]:opacity-80">
              <Card>
                <VStack space="sm">
                  <Text size="lg" className="font-semibold">
                    {role === 'sent'
                      ? `${t.recipient} : ${item.recipient_name}`
                      : `${t.sentOn} ${formatDateFr(item.created_at.slice(0, 10))}`}
                  </Text>
                  <StatusBadge status={item.status} />
                </VStack>
              </Card>
            </Pressable>
          </Link>
        )}
      />
    </Screen>
  );
}
