import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { Linking, View } from 'react-native';

import { scanErrorMessage, useScanAction, useScanPreview } from '../../src/api/scan';
import { Button, Field, FormError, FormHint } from '../../src/auth/AuthForm';
import { Card } from '../../src/components/ui/card';
import { Heading } from '../../src/components/ui/heading';
import { Pressable } from '../../src/components/ui/pressable';
import { Text } from '../../src/components/ui/text';
import { VStack } from '../../src/components/ui/vstack';
import fr from '../../src/i18n/fr';
import { Screen } from '../../src/ui/Screen';
import { LoadingState } from '../../src/ui/StateViews';
const decimal = (s: string) => s.trim().replace(',', '.');

export default function Scan() {
  const [permission, requestPermission] = useCameraPermissions();
  const [token, setToken] = useState<string | null>(null);
  const [price, setPrice] = useState('');
  const [weight, setWeight] = useState('');
  const [verified, setVerified] = useState(false);
  const preview = useScanPreview(token);
  const action = useScanAction();
  const t = fr.scan;
  const scanned = useRef(false);
  const submitting = useRef(false);

  const reset = () => {
    scanned.current = false;
    submitting.current = false;
    setToken(null);
    setPrice('');
    setWeight('');
    setVerified(false);
    action.reset();
  };

  const confirm = () => {
    if (!token || !preview.data || action.isPending || submitting.current) return;
    submitting.current = true;
    if (preview.data.action === 'pickup') {
      action.mutate({
        token,
        price: decimal(price),
        weight_kg: Number(decimal(weight)),
        client_verified: preview.data.sender_verified ? false : verified,
      }, { onError: () => { submitting.current = false; } });
    } else {
      action.mutate({ token }, { onError: () => { submitting.current = false; } });
    }
  };

  if (!permission) {
    return <LoadingState message={t.permissionLoading} />;
  }

  if (!permission.granted) {
    const settings = permission.canAskAgain === false;
    return (
      <Screen>
        <VStack space="md" className="py-6">
          <FormError>{t.permissionDenied}</FormError>
          {settings && <FormHint>{t.openSettingsHint}</FormHint>}
          <Button
            label={t.retry}
            onPress={() => (settings ? Linking.openSettings() : requestPermission())}
          />
        </VStack>
      </Screen>
    );
  }

  if (token === null) {
    return (
      <View className="flex-1 bg-black">
        <CameraView
          style={{ flex: 1 }}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => {
            if (scanned.current) return;
            scanned.current = true;
            setToken(data);
          }}
        />
        <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
          <View className="h-64 w-64 rounded-3xl border-4 border-white/90" />
        </View>
        <View className="bg-card px-5 py-4">
          <Text accessibilityRole="text" className="text-center font-medium">
            {t.aim}
          </Text>
        </View>
      </View>
    );
  }

  if (preview.isLoading) {
    return <LoadingState message={t.loading} />;
  }

  if (preview.isError || !preview.data) {
    return (
      <Screen>
        <VStack space="md" className="py-6">
          <FormError>{scanErrorMessage(preview.error)}</FormError>
          <Button label={t.scanAgain} onPress={reset} />
        </VStack>
      </Screen>
    );
  }

  if (action.isSuccess) {
    return (
      <Screen>
        <VStack space="lg" className="items-center py-6">
          <Text accessibilityElementsHidden importantForAccessibility="no" className="text-5xl text-success">
            ✓
          </Text>
          <Heading size="xl" accessibilityRole="header" className="text-center text-success">
            {t.done}
          </Heading>
          <Button label={t.scanAgain} onPress={reset} />
        </VStack>
      </Screen>
    );
  }

  const { action: kind, shipment, sender_verified } = preview.data;
  const label = {
    pickup: t.confirmPickup,
    arrive: t.confirmArrive,
    deliver: t.confirmDeliver,
    none: '',
  }[kind];
  const pickupInvalid =
    kind === 'pickup' &&
    (decimal(price) === '' || decimal(weight) === '' || !Number.isFinite(Number(decimal(weight))));

  return (
    <Screen>
      <VStack space="lg">
        <Card>
          <Heading size="lg">
            {t.recipient} : {shipment.recipient_name}
          </Heading>
        </Card>
        {kind === 'none' ? (
          <Text className="text-muted-foreground">{t.nothingToDo}</Text>
        ) : (
          <VStack>
            {kind === 'pickup' && (
              <>
                <Field placeholder={t.price} value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
                <Field placeholder={t.weight} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
                {!sender_verified && (
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: verified }}
                    onPress={() => setVerified((v) => !v)}
                    className="mb-4 min-h-11 flex-row items-center data-[active=true]:opacity-70"
                  >
                    <View
                      className={`mr-3 h-6 w-6 items-center justify-center rounded border-2 ${
                        verified ? 'border-primary bg-primary' : 'border-input bg-card'
                      }`}
                    >
                      <Text className="text-sm font-bold text-primary-foreground">{verified ? '✓' : ''}</Text>
                    </View>
                    <Text>{t.clientVerified}</Text>
                  </Pressable>
                )}
              </>
            )}
            {action.isError && <FormError>{scanErrorMessage(action.error)}</FormError>}
            <Button
              label={action.isPending ? t.sending : label}
              onPress={confirm}
              disabled={action.isPending || pickupInvalid}
              busy={action.isPending}
            />
          </VStack>
        )}
        <Pressable onPress={reset} accessibilityRole="button" className="min-h-11 items-center justify-center">
          <Text className="font-medium text-primary">{t.scanAgain}</Text>
        </Pressable>
      </VStack>
    </Screen>
  );
}
