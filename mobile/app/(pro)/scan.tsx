import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { Linking, Pressable, Text, TextInput, View } from 'react-native';

import { scanErrorMessage, useScanAction, useScanPreview } from '../../src/api/scan';
import { Button, formStyles } from '../../src/auth/AuthForm';
import fr from '../../src/i18n/fr';

const input = { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 12 };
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

  const wrapper = { flex: 1, padding: 24, justifyContent: 'center' as const };

  if (!permission) {
    return (
      <View style={wrapper}>
        <Text>{t.permissionLoading}</Text>
      </View>
    );
  }

  if (!permission.granted) {
    const settings = permission.canAskAgain === false;
    return (
      <View style={wrapper}>
        <Text style={formStyles.error}>{t.permissionDenied}</Text>
        {settings && <Text style={formStyles.hint}>{t.openSettingsHint}</Text>}
        <Button
          label={t.retry}
          onPress={() => (settings ? Linking.openSettings() : requestPermission())}
        />
      </View>
    );
  }

  if (token === null) {
    return (
      <View style={{ flex: 1 }}>
        <CameraView
          style={{ flex: 1 }}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => {
            if (scanned.current) return;
            scanned.current = true;
            setToken(data);
          }}
        />
        <Text style={{ padding: 16, textAlign: 'center' }}>{t.aim}</Text>
      </View>
    );
  }

  if (preview.isLoading) {
    return (
      <View style={wrapper}>
        <Text>{t.loading}</Text>
      </View>
    );
  }

  if (preview.isError || !preview.data) {
    return (
      <View style={wrapper}>
        <Text style={formStyles.error}>{scanErrorMessage(preview.error)}</Text>
        <Button label={t.scanAgain} onPress={reset} />
      </View>
    );
  }

  if (action.isSuccess) {
    return (
      <View style={wrapper}>
        <Text style={{ fontSize: 18, marginBottom: 16 }}>{t.done}</Text>
        <Button label={t.scanAgain} onPress={reset} />
      </View>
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
    <View style={wrapper}>
      <Text style={{ fontSize: 18, marginBottom: 16 }}>
        {t.recipient} : {shipment.recipient_name}
      </Text>
      {kind === 'none' ? (
        <Text style={{ marginBottom: 16 }}>{t.nothingToDo}</Text>
      ) : (
        <>
          {kind === 'pickup' && (
            <>
              <TextInput
                value={price}
                onChangeText={setPrice}
                placeholder={t.price}
                keyboardType="decimal-pad"
                style={input}
              />
              <TextInput
                value={weight}
                onChangeText={setWeight}
                placeholder={t.weight}
                keyboardType="decimal-pad"
                style={input}
              />
              {!sender_verified && (
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: verified }}
                  onPress={() => setVerified((v) => !v)}
                  style={{ marginBottom: 12 }}
                >
                  <View style={{ flexDirection: 'row' }}>
                    <Text style={{ marginRight: 8 }}>{verified ? '☑' : '☐'}</Text>
                    <Text>{t.clientVerified}</Text>
                  </View>
                </Pressable>
              )}
            </>
          )}
          {action.isError && <Text style={formStyles.error}>{scanErrorMessage(action.error)}</Text>}
          <Button
            label={action.isPending ? t.sending : label}
            onPress={confirm}
            disabled={action.isPending || pickupInvalid}
          />
        </>
      )}
      <Pressable onPress={reset} style={{ marginTop: 16 }}>
        <Text style={formStyles.link}>{t.scanAgain}</Text>
      </Pressable>
    </View>
  );
}
