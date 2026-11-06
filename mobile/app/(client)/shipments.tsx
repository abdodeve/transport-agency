import { Link } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { useShipments } from '../../src/api/shipments';
import { formatDateFr } from '../../src/i18n/date';
import fr from '../../src/i18n/fr';

type Role = 'sent' | 'incoming';

export default function Shipments() {
  const [role, setRole] = useState<Role>('sent');
  const { data, isLoading, isError } = useShipments(role);
  const t = fr.shipments;

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <View style={{ flexDirection: 'row', marginBottom: 16 }}>
        {(['sent', 'incoming'] as const).map((r) => (
          <Pressable key={r} onPress={() => setRole(r)} style={{ marginRight: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: role === r ? 'bold' : 'normal' }}>
              {r === 'sent' ? t.sentTab : t.incomingTab}
            </Text>
          </Pressable>
        ))}
      </View>
      {isLoading && <Text>{t.loading}</Text>}
      {isError && <Text>{t.error}</Text>}
      {data && data.length === 0 && <Text>{role === 'sent' ? t.emptySent : t.emptyIncoming}</Text>}
      <FlatList
        data={data ?? []}
        keyExtractor={(s) => String(s.id)}
        renderItem={({ item }) => (
          <Link href={{ pathname: '/shipment/[id]', params: { id: item.id } }}>
            <View style={{ paddingVertical: 10 }}>
              <Text style={{ fontSize: 18 }}>
                {role === 'sent'
                  ? `${t.recipient} : ${item.recipient_name}`
                  : `${t.sentOn} ${formatDateFr(item.created_at.slice(0, 10))}`}
              </Text>
              <Text>{t.status[item.status]}</Text>
            </View>
          </Link>
        )}
      />
    </View>
  );
}
