import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { useAgencies } from '../../src/api/agencies';
import { shipmentErrorMessage, useCreateShipment } from '../../src/api/shipments';
import { Button, Field, formStyles } from '../../src/auth/AuthForm';
import { formatDateFr } from '../../src/i18n/date';
import fr from '../../src/i18n/fr';

const unique = (xs: string[]) => Array.from(new Set(xs));

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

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

export default function NewShipmentScreen() {
  const params = useLocalSearchParams<{
    destCity?: string;
    originCity?: string;
    agencyId?: string;
  }>();
  const all = useAgencies('');
  const create = useCreateShipment();

  const [originQuery, setOriginQuery] = useState(params.originCity ?? '');
  const [destinationCity, setDestinationCity] = useState<string | null>(
    params.destCity ?? null,
  );
  const [originCity, setOriginCity] = useState<string | null>(
    params.originCity ?? null,
  );
  const [agencyId, setAgencyId] = useState<string | null>(
    params.agencyId ?? null,
  );
  const [originLoc, setOriginLoc] = useState<string | null>(null);
  const [destLoc, setDestLoc] = useState<string | null>(null);
  const [routeId, setRouteId] = useState<string | null>(null);
  const [cityQuery, setCityQuery] = useState(params.destCity ?? '');
  const [destSuggestionsOpen, setDestSuggestionsOpen] = useState(!params.destCity);
  const [originSuggestionsOpen, setOriginSuggestionsOpen] = useState(!params.originCity);
  const [agencyQuery, setAgencyQuery] = useState('');
  const [agencySuggestionsOpen, setAgencySuggestionsOpen] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (all.isLoading) return <Text style={{ padding: 24 }}>{fr.agencies.loading}</Text>;
  if (all.isError || !all.data) return <Text style={{ padding: 24 }}>{fr.agencies.error}</Text>;

  if (create.data) {
    return (
      <View style={{ flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 24, marginBottom: 12 }}>{fr.shipment.successTitle}</Text>
        <QRCode value={create.data.pickup_token} size={220} />
        <Text style={{ marginTop: 16, textAlign: 'center' }}>{fr.shipment.successHint}</Text>
      </View>
    );
  }

  const allRoutes = all.data.flatMap((a) => a.routes);
  const destinationCities = unique(allRoutes.map((r) => r.destination_city)).sort();
  const visibleDestCities = cityQuery.trim()
    ? destinationCities.filter((c) => normalize(c).includes(normalize(cityQuery)))
    : destinationCities;

  const originCities = unique(allRoutes.map((r) => r.origin_city)).sort();
  const visibleOriginCities = originQuery.trim()
    ? originCities.filter((c) => normalize(c).includes(normalize(originQuery)))
    : originCities;

  const agencies = all.data;
  const visibleAgencies = agencyQuery.trim()
    ? agencies.filter((a) => a.name.toLowerCase().includes(agencyQuery.trim().toLowerCase()))
    : agencies;

  const agency = agencyId ? agencies.find((a) => String(a.id) === agencyId) : undefined;
  const originLocs = agency
    ? (originCity
        ? agency.locations.filter((l) => l.city === originCity)
        : agency.locations)
    : [];
  const destLocs = agency
    ? (destinationCity
        ? agency.locations.filter((l) => l.city === destinationCity)
        : agency.locations)
    : [];
  const routes = agency ? agency.routes : [];
  const locText = (l: { city: string; address: string }) => `${l.city} — ${l.address}`;

  const ready =
    agency !== undefined &&
    originLoc !== null &&
    destLoc !== null &&
    routeId !== null &&
    name.trim() !== '' &&
    phone.trim() !== '' &&
    !create.isPending;

  const submit = async () => {
    if (!originLoc || !destLoc || !routeId) return;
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

  const onPickDest = (c: string) => {
    if (c === destinationCity) return;
    setDestinationCity(c);
    setCityQuery(c);
    setDestSuggestionsOpen(false);
    setOriginQuery('');
    setOriginCity(null);
    setOriginSuggestionsOpen(true);
    setAgencyQuery('');
    setAgencySuggestionsOpen(true);
    setAgencyId(null);
    setOriginLoc(null);
    setDestLoc(null);
    setRouteId(null);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 24 }}>
      <Text style={{ fontSize: 24, marginBottom: 16 }}>{fr.shipment.newShipment}</Text>

      {/* --- Destination city --- */}
      <View style={{ marginBottom: 16 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: 6 }}>
          {fr.shipment.destinationCity}
        </Text>
        {destinationCity ? (
          <Pressable
            onPress={() => {
              setDestinationCity(null);
              setCityQuery('');
              setDestSuggestionsOpen(true);
              setOriginQuery('');
              setOriginCity(null);
              setOriginSuggestionsOpen(true);
              setAgencyQuery('');
              setAgencySuggestionsOpen(true);
              setAgencyId(null);
              setOriginLoc(null);
              setDestLoc(null);
              setRouteId(null);
            }}
            accessibilityRole="button"
          >
            <Text style={{ paddingVertical: 10 }}>{destinationCity}</Text>
          </Pressable>
        ) : (
          <>
            <TextInput
              testID="city-input"
              value={cityQuery}
              onChangeText={(t) => {
                setCityQuery(t);
                setDestSuggestionsOpen(true);
              }}
              placeholder={fr.shipment.searchCity}
              autoCapitalize="none"
              style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 }}
            />
            {destSuggestionsOpen && (
              <View
                testID="city-suggestions"
                style={{
                  borderWidth: 1,
                  borderTopWidth: 0,
                  borderColor: '#ccc',
                  borderBottomLeftRadius: 8,
                  borderBottomRightRadius: 8,
                }}
              >
                {visibleDestCities.length === 0 ? (
                  <Text style={{ padding: 12 }}>{fr.shipment.noCityFound}</Text>
                ) : (
                  visibleDestCities.map((c) => (
                    <Pressable key={c} onPress={() => onPickDest(c)} accessibilityRole="button">
                      <Text style={{ paddingVertical: 10, paddingHorizontal: 12 }}>{c}</Text>
                    </Pressable>
                  ))
                )}
              </View>
            )}
          </>
        )}
      </View>

      {/* --- Origin city --- */}
      <View style={{ marginBottom: 16 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: 6 }}>
          {fr.shipment.originCity}
        </Text>
        {originCity ? (
          <Pressable
            onPress={() => {
              setOriginCity(null);
              setOriginQuery('');
              setOriginSuggestionsOpen(true);
              setAgencyQuery('');
              setAgencySuggestionsOpen(true);
              setAgencyId(null);
              setOriginLoc(null);
              setDestLoc(null);
              setRouteId(null);
            }}
            accessibilityRole="button"
          >
            <Text style={{ paddingVertical: 10 }}>{originCity}</Text>
          </Pressable>
        ) : (
          <>
            <TextInput
              testID="origin-city-input"
              value={originQuery}
              onChangeText={setOriginQuery}
              placeholder={fr.shipment.searchCity}
              autoCapitalize="none"
              style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 }}
            />
            {originSuggestionsOpen && (
              <View
                testID="origin-city-suggestions"
                style={{
                  borderWidth: 1,
                  borderTopWidth: 0,
                  borderColor: '#ccc',
                  borderBottomLeftRadius: 8,
                  borderBottomRightRadius: 8,
                }}
              >
                {visibleOriginCities.length === 0 ? (
                  <Text style={{ padding: 12 }}>{fr.shipment.noCityFound}</Text>
                ) : (
                  visibleOriginCities.map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => {
                        setOriginCity(c);
                        setOriginQuery(c);
                        setOriginSuggestionsOpen(false);
                        setAgencyQuery('');
                        setAgencySuggestionsOpen(true);
                        setAgencyId(null);
                        setOriginLoc(null);
                        setDestLoc(null);
                        setRouteId(null);
                      }}
                      accessibilityRole="button"
                    >
                      <Text style={{ paddingVertical: 10, paddingHorizontal: 12 }}>{c}</Text>
                    </Pressable>
                  ))
                )}
              </View>
            )}
          </>
        )}
      </View>

      {/* --- Agency --- */}
      <View style={{ marginBottom: 16 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: 6 }}>
          {fr.shipment.agency}
        </Text>
        {agencyId ? (
          <Pressable
            onPress={() => {
              setAgencyId(null);
              setAgencyQuery('');
              setAgencySuggestionsOpen(true);
              setOriginLoc(null);
              setDestLoc(null);
              setRouteId(null);
            }}
            accessibilityRole="button"
          >
            <Text style={{ paddingVertical: 10 }}>{agencies.find((a) => String(a.id) === agencyId)?.name}</Text>
          </Pressable>
        ) : (
          <>
            <TextInput
              testID="agency-input"
              value={agencyQuery}
              onChangeText={setAgencyQuery}
              placeholder={fr.agencies.searchPlaceholder}
              autoCapitalize="none"
              style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 }}
            />
            {agencySuggestionsOpen && (
              <View
                testID="agency-suggestions"
                style={{
                  borderWidth: 1,
                  borderTopWidth: 0,
                  borderColor: '#ccc',
                  borderBottomLeftRadius: 8,
                  borderBottomRightRadius: 8,
                }}
              >
                {visibleAgencies.length === 0 ? (
                  <Text style={{ padding: 12 }}>{fr.agencies.empty}</Text>
                ) : (
                  visibleAgencies.map((a) => (
                    <Pressable
                      key={a.id}
                      onPress={() => {
                        setAgencyId(String(a.id));
                        setAgencyQuery(a.name);
                        setAgencySuggestionsOpen(false);
                        setOriginLoc(null);
                        setDestLoc(null);
                        setRouteId(null);
                      }}
                      accessibilityRole="button"
                    >
                      <Text style={{ paddingVertical: 10, paddingHorizontal: 12 }}>{a.name}</Text>
                    </Pressable>
                  ))
                )}
              </View>
            )}
          </>
        )}
      </View>

      {/* --- Origin location --- */}
      <Options
        label={fr.shipment.originLocation}
        options={originLocs.map((l) => ({ key: String(l.id), text: locText(l) }))}
        selected={originLoc}
        onSelect={setOriginLoc}
      />

      {/* --- Destination location --- */}
      <Options
        label={fr.shipment.destinationLocation}
        options={destLocs.map((l) => ({ key: String(l.id), text: locText(l) }))}
        selected={destLoc}
        onSelect={setDestLoc}
      />

      {/* --- Departure date --- */}
      <Options
        label={fr.shipment.departure}
        options={routes.map((r) => ({
          key: String(r.id),
          text: formatDateFr(r.departure_date),
        }))}
        selected={routeId}
        onSelect={setRouteId}
      />

      {/* --- Recipient --- */}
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