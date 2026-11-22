import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { useAgencies } from '../../src/api/agencies';
import { shipmentErrorMessage, useCreateShipment } from '../../src/api/shipments';
import { Button, Field, FormError } from '../../src/auth/AuthForm';
import { Heading } from '../../src/components/ui/heading';
import { Text } from '../../src/components/ui/text';
import { VStack } from '../../src/components/ui/vstack';
import { formatDateFr } from '../../src/i18n/date';
import fr from '../../src/i18n/fr';
import { Autocomplete, OptionList } from '../../src/ui/Pickers';
import { Screen } from '../../src/ui/Screen';
import { ErrorState, LoadingState } from '../../src/ui/StateViews';

const unique = (xs: string[]) => Array.from(new Set(xs));

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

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

  if (all.isLoading) return <LoadingState message={fr.agencies.loading} />;
  if (all.isError || !all.data) return <ErrorState message={fr.agencies.error} onRetry={() => all.refetch()} />;

  if (create.data) {
    return (
      <Screen>
        <VStack space="lg" className="items-center py-6">
          <Heading size="2xl" accessibilityRole="header">
            {fr.shipment.successTitle}
          </Heading>
          <View accessible accessibilityLabel={fr.shipments.qrAlt} className="rounded-xl bg-white p-4">
            <QRCode value={create.data.pickup_token} size={220} />
          </View>
          <Text className="text-center text-muted-foreground">{fr.shipment.successHint}</Text>
        </VStack>
      </Screen>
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

  const missingFields = () => {
    const labels: string[] = [];
    if (agency === undefined) labels.push(fr.shipment.agency);
    if (originLoc === null) labels.push(fr.shipment.originLocation);
    if (destLoc === null) labels.push(fr.shipment.destinationLocation);
    if (routeId === null) labels.push(fr.shipment.departure);
    if (name.trim() === '') labels.push(fr.shipment.recipientName);
    if (phone.trim() === '') labels.push(fr.shipment.recipientPhone);
    return labels;
  };

  const submit = async () => {
    if (create.isPending) return;
    const missing = missingFields();
    if (missing.length > 0 || !originLoc || !destLoc || !routeId) {
      setError(`${fr.shipment.errors.missingFields}${missing.join(', ')}.`);
      return;
    }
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

  const clearAfterDest = () => {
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
  const clearAfterOrigin = () => {
    setAgencyQuery('');
    setAgencySuggestionsOpen(true);
    setAgencyId(null);
    setOriginLoc(null);
    setDestLoc(null);
    setRouteId(null);
  };

  return (
    <Screen>
      {/* --- Destination city --- */}
      <Autocomplete
        label={fr.shipment.destinationCity}
        selectedText={destinationCity}
        onClear={() => {
          setDestinationCity(null);
          setCityQuery('');
          setDestSuggestionsOpen(true);
          clearAfterDest();
        }}
        query={cityQuery}
        onQueryChange={(t) => {
          setCityQuery(t);
          setDestSuggestionsOpen(true);
        }}
        placeholder={fr.shipment.searchCity}
        open={destSuggestionsOpen}
        options={visibleDestCities.map((c) => ({ key: c, text: c }))}
        emptyText={fr.shipment.noCityFound}
        onPick={onPickDest}
        inputTestID="city-input"
        suggestionsTestID="city-suggestions"
      />

      {/* --- Origin city --- */}
      <Autocomplete
        label={fr.shipment.originCity}
        selectedText={originCity}
        onClear={() => {
          setOriginCity(null);
          setOriginQuery('');
          setOriginSuggestionsOpen(true);
          clearAfterOrigin();
        }}
        query={originQuery}
        onQueryChange={setOriginQuery}
        placeholder={fr.shipment.searchCity}
        open={originSuggestionsOpen}
        options={visibleOriginCities.map((c) => ({ key: c, text: c }))}
        emptyText={fr.shipment.noCityFound}
        onPick={(c) => {
          setOriginCity(c);
          setOriginQuery(c);
          setOriginSuggestionsOpen(false);
          clearAfterOrigin();
        }}
        inputTestID="origin-city-input"
        suggestionsTestID="origin-city-suggestions"
      />

      {/* --- Agency --- */}
      <Autocomplete
        label={fr.shipment.agency}
        selectedText={agencyId ? (agencies.find((a) => String(a.id) === agencyId)?.name ?? null) : null}
        onClear={() => {
          setAgencyId(null);
          setAgencyQuery('');
          setAgencySuggestionsOpen(true);
          setOriginLoc(null);
          setDestLoc(null);
          setRouteId(null);
        }}
        query={agencyQuery}
        onQueryChange={setAgencyQuery}
        placeholder={fr.agencies.searchPlaceholder}
        open={agencySuggestionsOpen}
        options={visibleAgencies.map((a) => ({ key: String(a.id), text: a.name }))}
        emptyText={fr.agencies.empty}
        onPick={(id) => {
          const a = agencies.find((x) => String(x.id) === id);
          setAgencyId(id);
          setAgencyQuery(a?.name ?? '');
          setAgencySuggestionsOpen(false);
          setOriginLoc(null);
          setDestLoc(null);
          setRouteId(null);
        }}
        inputTestID="agency-input"
        suggestionsTestID="agency-suggestions"
      />

      <OptionList
        label={fr.shipment.originLocation}
        options={originLocs.map((l) => ({ key: String(l.id), text: locText(l) }))}
        selected={originLoc}
        onSelect={setOriginLoc}
      />
      <OptionList
        label={fr.shipment.destinationLocation}
        options={destLocs.map((l) => ({ key: String(l.id), text: locText(l) }))}
        selected={destLoc}
        onSelect={setDestLoc}
      />
      <OptionList
        label={fr.shipment.departure}
        options={routes.map((r) => ({ key: String(r.id), text: formatDateFr(r.departure_date) }))}
        selected={routeId}
        onSelect={setRouteId}
      />

      {/* --- Recipient --- */}
      <Field placeholder={fr.shipment.recipientName} value={name} onChangeText={setName} autoCapitalize="words" />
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
      {error && <FormError>{error}</FormError>}
      <Button
        label={create.isPending ? fr.shipment.sending : fr.shipment.submit}
        onPress={submit}
        busy={create.isPending}
      />
    </Screen>
  );
}
