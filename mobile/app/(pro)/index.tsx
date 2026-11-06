import { Link } from 'expo-router';
import { FlatList, Text, View } from 'react-native';

import { useShipments } from '../../src/api/shipments';
import { useAuth } from '../../src/auth/AuthContext';
import { Button } from '../../src/auth/AuthForm';
import fr from '../../src/i18n/fr';

export default function ProHome() {
  const { signOut } = useAuth();
  // For a pro, the API returns the shipments of their location whatever the role.
  const { data, isLoading, isError } = useShipments('sent');
  const t = fr.shipments;

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <Text style={{ fontSize: 24, marginBottom: 16 }}>{fr.scan.homeTitle}</Text>
      <Link href="/scan">
        <Text style={{ color: '#1a56db', paddingVertical: 10, fontSize: 18 }}>
          {fr.scan.openScanner}
        </Text>
      </Link>
      {isLoading && <Text>{t.loading}</Text>}
      {isError && <Text>{t.error}</Text>}
      {data && data.length === 0 && <Text>{fr.scan.empty}</Text>}
      <FlatList
        data={data ?? []}
        keyExtractor={(s) => String(s.id)}
        renderItem={({ item }) => (
          <View style={{ paddingVertical: 10 }}>
            <Text style={{ fontSize: 18 }}>{`${t.recipient} : ${item.recipient_name}`}</Text>
            <Text>{t.status[item.status]}</Text>
          </View>
        )}
      />
      <Button label={fr.home.signOut} onPress={signOut} />
    </View>
  );
}
