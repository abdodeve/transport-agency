import { Link } from 'expo-router';
import { useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';

import { useAgencies } from '../../src/api/agencies';
import { useAuth } from '../../src/auth/AuthContext';
import { Button } from '../../src/auth/AuthForm';
import fr from '../../src/i18n/fr';

export default function ClientHome() {
  const { signOut } = useAuth();
  const [q, setQ] = useState('');
  const { data, isLoading, isError } = useAgencies(q);

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder={fr.agencies.searchPlaceholder}
        autoCapitalize="none"
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 16 }}
      />
      {isLoading && <Text>{fr.agencies.loading}</Text>}
      {isError && <Text>{fr.agencies.error}</Text>}
      {data && data.length === 0 && <Text>{fr.agencies.empty}</Text>}
      <FlatList
        data={data ?? []}
        keyExtractor={(a) => String(a.id)}
        renderItem={({ item }) => (
          <Link href={{ pathname: '/agency/[id]', params: { id: item.id } }}>
            <Text style={{ fontSize: 18, paddingVertical: 10 }}>{item.name}</Text>
          </Link>
        )}
      />
      <Link href="/shipments">
        <Text style={{ color: '#1a56db', paddingVertical: 10 }}>{fr.shipments.myShipments}</Text>
      </Link>
      <Button label={fr.home.signOut} onPress={signOut} />
    </View>
  );
}
