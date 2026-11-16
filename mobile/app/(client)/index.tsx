import { Link } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';

import { useAgencies } from '../../src/api/agencies';
import { useAuth } from '../../src/auth/AuthContext';
import { Button } from '../../src/auth/AuthForm';
import fr from '../../src/i18n/fr';

/** Lower-case and strip accents so city search ignores them. */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export default function ClientHome() {
  const { signOut } = useAuth();
  const all = useAgencies('');
  const [destQuery, setDestQuery] = useState('');
  const [destCity, setDestCity] = useState<string | null>(null);
  const [originQuery, setOriginQuery] = useState('');
  const [originCity, setOriginCity] = useState<string | null>(null);

  if (all.isLoading) return <Text style={{ padding: 24 }}>{fr.agencies.loading}</Text>;
  if (all.isError || !all.data) return <Text style={{ padding: 24 }}>{fr.agencies.error}</Text>;

  const allRoutes = all.data.flatMap((a) => a.routes);

  /* ---- Step 2: origin-city selection ------------------------------------ */
  if (destCity && !originCity) {
    const originCities = Array.from(
      new Set(
        allRoutes
          .filter((r) => r.destination_city === destCity)
          .map((r) => r.origin_city),
      ),
    ).sort();
    const filtered = originQuery.trim()
      ? originCities.filter((c) => normalize(c).includes(normalize(originQuery)))
      : originCities;

    return (
      <View style={{ flex: 1, padding: 24 }}>
        <Pressable
          onPress={() => {
            setDestCity(null);
            setDestQuery('');
            setOriginCity(null);
            setOriginQuery('');
          }}
          accessibilityRole="button"
        >
          <Text style={{ color: '#1a56db', marginBottom: 16 }}>
            {'\u2190 ' + fr.agencies.changeCity}
          </Text>
        </Pressable>
        <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: 6 }}>
          {fr.shipment.originCity}
        </Text>
        <TextInput
          value={originQuery}
          onChangeText={setOriginQuery}
          placeholder={fr.agencies.citySearchPlaceholder}
          autoCapitalize="none"
          style={{
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 8,
            padding: 12,
            marginBottom: 16,
          }}
        />
        {filtered.length === 0 ? (
          <Text>{fr.agencies.noCity}</Text>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(c) => c}
            renderItem={({ item }) => (
              <Pressable onPress={() => setOriginCity(item)} accessibilityRole="button">
                <Text style={{ fontSize: 18, paddingVertical: 10 }}>{item}</Text>
              </Pressable>
            )}
          />
        )}
        <Link href="/shipments">
          <Text style={{ color: '#1a56db', paddingVertical: 10 }}>{fr.shipments.myShipments}</Text>
        </Link>
        <Button label={fr.home.signOut} onPress={signOut} />
      </View>
    );
  }

  /* ---- Step 3: results (agencies for the route pair) -------------------- */
  if (destCity && originCity) {
    const matching = all.data.filter((a) =>
      a.routes.some(
        (r) =>
          r.origin_city === originCity && r.destination_city === destCity,
      ),
    );

    return (
      <View style={{ flex: 1, padding: 24 }}>
        <Pressable
          onPress={() => {
            setOriginCity(null);
            setOriginQuery('');
          }}
          accessibilityRole="button"
        >
          <Text style={{ color: '#1a56db', marginBottom: 16 }}>
            {'\u2190 ' + fr.agencies.changeCity}
          </Text>
        </Pressable>
        <Text style={{ fontSize: 24, marginBottom: 12 }}>
          {`${originCity} → ${destCity}`}
        </Text>
        {matching.length === 0 && <Text>{fr.agencies.emptyInCity}</Text>}
        <FlatList
          data={matching}
          keyExtractor={(a) => String(a.id)}
          renderItem={({ item }) => (
            <Link
              href={{
                pathname: '/agency/[id]',
                params: { id: item.id, originCity, destCity },
              }}
              style={{ marginBottom: 8 }}
            >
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

  /* ---- Step 1: destination-city selection ------------------------------- */
  const destCities = Array.from(new Set(allRoutes.map((r) => r.destination_city))).sort();
  const filtered = destQuery.trim()
    ? destCities.filter((c) => normalize(c).includes(normalize(destQuery)))
    : destCities;

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: 6 }}>
        {fr.shipment.destinationCity}
      </Text>
      <TextInput
        value={destQuery}
        onChangeText={setDestQuery}
        placeholder={fr.agencies.citySearchPlaceholder}
        autoCapitalize="none"
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          padding: 12,
          marginBottom: 16,
        }}
      />
      {filtered.length === 0 ? (
        <Text>{fr.agencies.noCity}</Text>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(c) => c}
          renderItem={({ item }) => (
            <Pressable onPress={() => setDestCity(item)} accessibilityRole="button">
              <Text style={{ fontSize: 18, paddingVertical: 10 }}>{item}</Text>
            </Pressable>
          )}
        />
      )}
      <Link href="/shipments">
        <Text style={{ color: '#1a56db', paddingVertical: 10 }}>{fr.shipments.myShipments}</Text>
      </Link>
      <Button label={fr.home.signOut} onPress={signOut} />
    </View>
  );
}