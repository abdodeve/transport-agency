import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Text } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { useCancelShipment, useShipment } from '../../../src/api/shipments';
import { useAuth } from '../../../src/auth/AuthContext';
import { Button } from '../../../src/auth/AuthForm';
import fr from '../../../src/i18n/fr';

export default function ShipmentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const shipmentId = Number(id);
  const { user } = useAuth();
  const { data, isLoading, isError } = useShipment(shipmentId);
  const cancel = useCancelShipment(shipmentId);
  const t = fr.shipments;

  if (isLoading) return <Text style={{ padding: 24 }}>{t.loading}</Text>;
  if (isError || !data) return <Text style={{ padding: 24 }}>{t.error}</Text>;

  const isSender = user?.id === data.sender_id;

  return (
    <ScrollView contentContainerStyle={{ padding: 24 }}>
      <Text style={{ fontSize: 24, marginBottom: 8 }}>{`${t.recipient} : ${data.recipient_name}`}</Text>
      <Text style={{ fontSize: 18, marginBottom: 16 }}>{t.status[data.status]}</Text>
      {data.handover_token ? (
        <>
          <Text style={{ marginBottom: 12 }}>{t.handoverHint}</Text>
          <QRCode value={data.handover_token} size={220} />
        </>
      ) : null}
      {data.pickup_token && data.status === 'created' ? (
        <>
          <Text style={{ fontSize: 18, marginBottom: 4 }}>{t.pickupTitle}</Text>
          <Text style={{ marginBottom: 12 }}>{t.pickupHint}</Text>
          <QRCode value={data.pickup_token} size={220} />
        </>
      ) : null}
      {isSender && data.status === 'created' && (
        <Button
          label={cancel.isPending ? t.cancelling : t.cancel}
          onPress={() => cancel.mutate()}
          disabled={cancel.isPending}
        />
      )}
      {cancel.isError && <Text>{t.cancelError}</Text>}
    </ScrollView>
  );
}
