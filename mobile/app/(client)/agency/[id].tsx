import { Link, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { useAgency } from '../../../src/api/agencies';
import { formatDateFr } from '../../../src/i18n/date';
import fr from '../../../src/i18n/fr';

export default function AgencyScreen() {
  const { id, originCity, destCity } = useLocalSearchParams<{
    id: string;
    originCity?: string;
    destCity?: string;
  }>();
  const { data, isLoading, isError } = useAgency(Number(id));

  if (isLoading) return <Text style={{ padding: 24 }}>{fr.agencies.loading}</Text>;
  if (isError || !data) return <Text style={{ padding: 24 }}>{fr.agencies.error}</Text>;

  const relevantRoutes = data.routes.filter(
    (r) =>
      !originCity ||
      !destCity ||
      (r.origin_city === originCity && r.destination_city === destCity),
  );

  return (
    <ScrollView contentContainerStyle={{ padding: 24 }}>
      <Text style={{ fontSize: 24, marginBottom: 16 }}>{data.name}</Text>
      <Link
        href={{
          pathname: '/new-shipment',
          params: { agencyId: data.id, originCity, destCity },
        }}
      >
        <Text style={{ color: '#1a56db', marginBottom: 16 }}>{fr.shipment.startShipment}</Text>
      </Link>
      <Text style={{ fontSize: 18, marginBottom: 8 }}>{fr.agencies.products}</Text>
      {data.accepted_products.map((p) => (
        <Text key={p}>{p}</Text>
      ))}
      <Text style={{ fontSize: 18, marginTop: 16, marginBottom: 8 }}>{fr.agencies.routes}</Text>
      {relevantRoutes.length === 0 && <Text>{fr.agencies.noRoutes}</Text>}
      {relevantRoutes.map((r) => (
        <View key={r.id} style={{ marginBottom: 12 }}>
          <Text>{`${r.origin_city} → ${r.destination_city}`}</Text>
          <Text>{`${fr.agencies.departure} : ${formatDateFr(r.departure_date)}`}</Text>
          <Text>{`${fr.agencies.arrival} : ${formatDateFr(r.estimated_arrival_date)}`}</Text>
        </View>
      ))}
    </ScrollView>
  );
}