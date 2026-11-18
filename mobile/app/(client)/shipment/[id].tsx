import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { useCancelShipment, useShipment } from '../../../src/api/shipments';
import { useAuth } from '../../../src/auth/AuthContext';
import { Button, FormError } from '../../../src/auth/AuthForm';
import { Card } from '../../../src/components/ui/card';
import { Heading } from '../../../src/components/ui/heading';
import { Text } from '../../../src/components/ui/text';
import { VStack } from '../../../src/components/ui/vstack';
import fr from '../../../src/i18n/fr';
import { Screen } from '../../../src/ui/Screen';
import { ErrorState, LoadingState } from '../../../src/ui/StateViews';
import { StatusBadge } from '../../../src/ui/StatusBadge';

function QrBlock({ title, hint, value }: { title?: string; hint: string; value: string }) {
  return (
    <Card className="items-center">
      <VStack space="md" className="items-center">
        {title ? (
          <Heading size="md" accessibilityRole="header">
            {title}
          </Heading>
        ) : null}
        <Text className="text-center text-muted-foreground">{hint}</Text>
        <View accessible accessibilityLabel={fr.shipments.qrAlt} className="rounded-xl bg-white p-4">
          <QRCode value={value} size={220} />
        </View>
      </VStack>
    </Card>
  );
}

export default function ShipmentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const shipmentId = Number(id);
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useShipment(shipmentId);
  const cancel = useCancelShipment(shipmentId);
  const t = fr.shipments;

  if (isLoading) return <LoadingState message={t.loading} />;
  if (isError || !data) return <ErrorState message={t.error} onRetry={() => refetch()} />;

  const isSender = user?.id === data.sender_id;

  return (
    <Screen>
      <VStack space="lg">
        <VStack space="sm">
          <Heading size="2xl" accessibilityRole="header">{`${t.recipient} : ${data.recipient_name}`}</Heading>
          <StatusBadge status={data.status} />
        </VStack>
        {data.handover_token ? <QrBlock hint={t.handoverHint} value={data.handover_token} /> : null}
        {data.pickup_token && data.status === 'created' ? (
          <QrBlock title={t.pickupTitle} hint={t.pickupHint} value={data.pickup_token} />
        ) : null}
        {isSender && data.status === 'created' && (
          <Button
            label={cancel.isPending ? t.cancelling : t.cancel}
            onPress={() => cancel.mutate()}
            disabled={cancel.isPending}
            busy={cancel.isPending}
            variant="destructive"
          />
        )}
        {cancel.isError && <FormError>{t.cancelError}</FormError>}
      </VStack>
    </Screen>
  );
}
