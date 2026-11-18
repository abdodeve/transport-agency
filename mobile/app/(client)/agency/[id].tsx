import { Link, useLocalSearchParams } from 'expo-router';

import { useAgency } from '../../../src/api/agencies';
import { Badge, BadgeText } from '../../../src/components/ui/badge';
import { Card } from '../../../src/components/ui/card';
import { Heading } from '../../../src/components/ui/heading';
import { HStack } from '../../../src/components/ui/hstack';
import { Pressable } from '../../../src/components/ui/pressable';
import { Text } from '../../../src/components/ui/text';
import { VStack } from '../../../src/components/ui/vstack';
import { formatDateFr } from '../../../src/i18n/date';
import fr from '../../../src/i18n/fr';
import { Screen } from '../../../src/ui/Screen';
import { EmptyState, ErrorState, LoadingState } from '../../../src/ui/StateViews';

export default function AgencyScreen() {
  const { id, originCity, destCity } = useLocalSearchParams<{
    id: string;
    originCity?: string;
    destCity?: string;
  }>();
  const { data, isLoading, isError, refetch } = useAgency(Number(id));

  if (isLoading) return <LoadingState message={fr.agencies.loading} />;
  if (isError || !data) return <ErrorState message={fr.agencies.error} onRetry={() => refetch()} />;

  const relevantRoutes = data.routes.filter(
    (r) => !originCity || !destCity || (r.origin_city === originCity && r.destination_city === destCity),
  );

  return (
    <Screen title={data.name}>
      <VStack space="lg">
        <Link
          href={{ pathname: '/new-shipment', params: { agencyId: data.id, originCity, destCity } }}
          asChild
        >
          <Pressable
            accessibilityRole="link"
            className="min-h-12 items-center justify-center rounded-md bg-primary px-4 data-[active=true]:opacity-90"
          >
            <Text className="font-semibold text-primary-foreground">{fr.shipment.startShipment}</Text>
          </Pressable>
        </Link>

        <VStack space="sm">
          <Heading size="md" accessibilityRole="header">
            {fr.agencies.products}
          </Heading>
          <HStack space="sm" className="flex-wrap">
            {data.accepted_products.map((p) => (
              <Badge key={p} variant="secondary" className="px-3 py-1">
                <BadgeText className="normal-case">{p}</BadgeText>
              </Badge>
            ))}
          </HStack>
        </VStack>

        <VStack space="sm">
          <Heading size="md" accessibilityRole="header">
            {fr.agencies.routes}
          </Heading>
          {relevantRoutes.length === 0 && <EmptyState message={fr.agencies.noRoutes} />}
          {relevantRoutes.map((r) => (
            <Card key={r.id}>
              <VStack space="xs">
                <Text className="font-semibold">{`${r.origin_city} → ${r.destination_city}`}</Text>
                <Text size="sm" className="text-muted-foreground">{`${fr.agencies.departure} : ${formatDateFr(r.departure_date)}`}</Text>
                <Text size="sm" className="text-muted-foreground">{`${fr.agencies.arrival} : ${formatDateFr(r.estimated_arrival_date)}`}</Text>
              </VStack>
            </Card>
          ))}
        </VStack>
      </VStack>
    </Screen>
  );
}
