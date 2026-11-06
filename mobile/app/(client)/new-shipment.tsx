import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { useAgency } from '../../src/api/agencies';
import { shipmentErrorMessage, useCreateShipment } from '../../src/api/shipments';
import { Button, Field, formStyles } from '../../src/auth/AuthForm';
import { formatDateFr } from '../../src/i18n/date';
import fr from '../../src/i18n/fr';

function Options({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: { key: string; text: string }[];
  selected: string | null;
  onSelect: (key: string) => void;
}) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: 6 }}>{label}</Text>
      {options.map((o) => (
        <Pressable key={o.key} onPress={() => onSelect(o.key)} accessibilityRole="button">
          <Text style={{ paddingVertical: 8, fontWeight: o.key === selected ? '700' : '400' }}>
            {o.text}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const unique = (xs: string[]) => Array.from(new Set(xs));

export default function NewShipmentScreen() {
  const { agencyId } = useLocalSearchParams<{ agencyId: string }>();
  const { data: agency, isLoading, isError } = useAgency(Number(agencyId));
  const create = useCreateShipment();

  const [originCity, setOriginCity] = useState<string | null>(null);
  const [originLoc, setOriginLoc] = useState<string | null>(null);
  const [destCity, setDestCity] = useState<string | null>(null);
  const [destLoc, setDestLoc] = useState<string | null>(null);
  const [routeId, setRouteId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (isLoading) return <Text style={{ padding: 24 }}>{fr.agencies.loading}</Text>;
  if (isError || !agency) return <Text style={{ padding: 24 }}>{fr.agencies.error}</Text>;

  if (create.data) {
    return (
      <View style={{ flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 24, marginBottom: 12 }}>{fr.shipment.successTitle}</Text>
        <QRCode value={create.data.pickup_token} size={220} />
        <Text style={{ marginTop: 16, textAlign: 'center' }}>{fr.shipment.successHint}</Text>
      </View>
    );
  }

  const originCities = unique(agency.routes.map((r) => r.origin_city));
  const originLocs = agency.locations.filter((l) => l.city === originCity);
  const destCities = unique(
    agency.routes.filter((r) => r.origin_city === originCity).map((r) => r.destination_city),
  );
  const destLocs = agency.locations.filter((l) => l.city === destCity);
  const routes = agency.routes.filter(
    (r) => r.origin_city === originCity && r.destination_city === destCity,
  );
  const locText = (l: { city: string; address: string }) => `${l.city} — ${l.address}`;

  const ready =
    originLoc !== null &&
    destLoc !== null &&
    routeId !== null &&
    name.trim() !== '' &&
    phone.trim() !== '' &&
    !create.isPending;

  const submit = async () => {
    setError(null);
    try {
      await create.mutateAsync({
        origin_location_id: Number(originLoc),
        destination_location_id: Number(destLoc),
        route_id: Number(routeId),
        recipient_name: name.trim(),
        recipient_phone: phone,
        ...(email.trim() ? { recipient_email: email.trim() } : {}),
      });
    } catch (e) {
      setError(shipmentErrorMessage(e));
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 24 }}>
      <Text style={{ fontSize: 24, marginBottom: 16 }}>{fr.shipment.newShipment}</Text>
      <Options
        label={fr.shipment.originCity}
        options={originCities.map((c) => ({ key: c, text: c }))}
        selected={originCity}
        onSelect={(c) => {
          setOriginCity(c);
          setOriginLoc(null);
          setDestCity(null);
          setDestLoc(null);
          setRouteId(null);
        }}
      />
      {originCity && (
        <Options
          label={fr.shipment.originLocation}
          options={originLocs.map((l) => ({ key: String(l.id), text: locText(l) }))}
          selected={originLoc}
          onSelect={setOriginLoc}
        />
      )}
      {originCity && (
        <Options
          label={fr.shipment.destinationCity}
          options={destCities.map((c) => ({ key: c, text: c }))}
          selected={destCity}
          onSelect={(c) => {
            setDestCity(c);
            setDestLoc(null);
            setRouteId(null);
          }}
        />
      )}
      {destCity && (
        <Options
          label={fr.shipment.destinationLocation}
          options={destLocs.map((l) => ({ key: String(l.id), text: locText(l) }))}
          selected={destLoc}
          onSelect={setDestLoc}
        />
      )}
      {destCity && (
        <Options
          label={fr.shipment.departure}
          options={routes.map((r) => ({ key: String(r.id), text: formatDateFr(r.departure_date) }))}
          selected={routeId}
          onSelect={setRouteId}
        />
      )}
      <Field
        placeholder={fr.shipment.recipientName}
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
      />
      <Field
        placeholder={fr.shipment.recipientPhone}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <Field
        placeholder={fr.shipment.recipientEmail}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />
      {error && <Text style={formStyles.error}>{error}</Text>}
      <Button
        label={create.isPending ? fr.shipment.sending : fr.shipment.submit}
        onPress={submit}
        disabled={!ready}
      />
    </ScrollView>
  );
}
