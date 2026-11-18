import { Link } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useAgencies } from '../../src/api/agencies';
import { useAuth } from '../../src/auth/AuthContext';
import { Button } from '../../src/auth/AuthForm';
import { Card } from '../../src/components/ui/card';
import { Heading } from '../../src/components/ui/heading';
import { Input, InputField } from '../../src/components/ui/input';
import { Pressable } from '../../src/components/ui/pressable';
import { Text } from '../../src/components/ui/text';
import { VStack } from '../../src/components/ui/vstack';
import fr from '../../src/i18n/fr';
import { EmptyState, ErrorState, LoadingState } from '../../src/ui/StateViews';
import { Screen } from '../../src/ui/Screen';

/** Lower-case and strip accents so city search ignores them. */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

function BackLink({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={fr.agencies.changeCity}
      className="mb-4 min-h-11 justify-center self-start data-[active=true]:opacity-60"
    >
      <Text className="font-medium text-primary">{'← ' + fr.agencies.changeCity}</Text>
    </Pressable>
  );
}

function CityRow({ city, onPress }: { city: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="min-h-12 justify-center border-b border-border bg-card px-4 py-3 data-[active=true]:bg-secondary data-[hover=true]:bg-secondary"
    >
      <Text size="lg">{city}</Text>
    </Pressable>
  );
}

function Footer() {
  const { signOut } = useAuth();
  return (
    <VStack space="sm" className="mt-6">
      <Link href="/shipments" asChild>
        <Pressable accessibilityRole="link" className="min-h-11 justify-center data-[active=true]:opacity-60">
          <Text className="text-center font-medium text-primary">{fr.shipments.myShipments}</Text>
        </Pressable>
      </Link>
      <Button label={fr.home.signOut} onPress={signOut} variant="outline" />
    </VStack>
  );
}

function CitySearch({
  title,
  query,
  onQuery,
  cities,
  onPick,
}: {
  title: string;
  query: string;
  onQuery: (q: string) => void;
  cities: string[];
  onPick: (c: string) => void;
}) {
  return (
    <>
      <Text size="sm" className="mb-1.5 font-semibold">
        {title}
      </Text>
      <Input className="mb-4 min-h-12 bg-card">
        <InputField
          value={query}
          onChangeText={onQuery}
          placeholder={fr.agencies.citySearchPlaceholder}
          accessibilityLabel={title}
          autoCapitalize="none"
        />
      </Input>
      {cities.length === 0 ? (
        <EmptyState message={fr.agencies.noCity} />
      ) : (
        <View className="overflow-hidden rounded-lg border border-b-0 border-border">
          {cities.map((c) => (
            <CityRow key={c} city={c} onPress={() => onPick(c)} />
          ))}
        </View>
      )}
    </>
  );
}

export default function ClientHome() {
  const all = useAgencies('');
  const [destQuery, setDestQuery] = useState('');
  const [destCity, setDestCity] = useState<string | null>(null);
  const [originQuery, setOriginQuery] = useState('');
  const [originCity, setOriginCity] = useState<string | null>(null);

  if (all.isLoading) return <LoadingState message={fr.agencies.loading} />;
  if (all.isError || !all.data) {
    return <ErrorState message={fr.agencies.error} onRetry={() => all.refetch()} />;
  }

  const allRoutes = all.data.flatMap((a) => a.routes);

  /* ---- Step 2: origin-city selection ------------------------------------ */
  if (destCity && !originCity) {
    const originCities = Array.from(
      new Set(allRoutes.filter((r) => r.destination_city === destCity).map((r) => r.origin_city)),
    ).sort();
    const filtered = originQuery.trim()
      ? originCities.filter((c) => normalize(c).includes(normalize(originQuery)))
      : originCities;

    return (
      <Screen edges={['top', 'bottom']}>
        <BackLink
          onPress={() => {
            setDestCity(null);
            setDestQuery('');
            setOriginCity(null);
            setOriginQuery('');
          }}
        />
        <CitySearch
          title={fr.shipment.originCity}
          query={originQuery}
          onQuery={setOriginQuery}
          cities={filtered}
          onPick={setOriginCity}
        />
        <Footer />
      </Screen>
    );
  }

  /* ---- Step 3: results (agencies for the route pair) -------------------- */
  if (destCity && originCity) {
    const matching = all.data.filter((a) =>
      a.routes.some((r) => r.origin_city === originCity && r.destination_city === destCity),
    );

    return (
      <Screen edges={['top', 'bottom']}>
        <BackLink
          onPress={() => {
            setOriginCity(null);
            setOriginQuery('');
          }}
        />
        <Heading size="2xl" className="mb-4" accessibilityRole="header">
          {`${originCity} → ${destCity}`}
        </Heading>
        {matching.length === 0 && <EmptyState message={fr.agencies.emptyInCity} />}
        <VStack space="sm">
          {matching.map((item) => (
            <Link
              key={item.id}
              href={{ pathname: '/agency/[id]', params: { id: item.id, originCity, destCity } }}
              asChild
            >
              <Pressable accessibilityRole="link" accessibilityLabel={item.name}>
                <Card className="min-h-14 justify-center">
                  <Text size="lg" className="font-semibold">
                    {item.name}
                  </Text>
                </Card>
              </Pressable>
            </Link>
          ))}
        </VStack>
        <Footer />
      </Screen>
    );
  }

  /* ---- Step 1: destination-city selection ------------------------------- */
  const destCities = Array.from(new Set(allRoutes.map((r) => r.destination_city))).sort();
  const filtered = destQuery.trim()
    ? destCities.filter((c) => normalize(c).includes(normalize(destQuery)))
    : destCities;

  return (
    <Screen title={fr.appName} subtitle={fr.tagline} edges={['top', 'bottom']}>
      <CitySearch
        title={fr.shipment.destinationCity}
        query={destQuery}
        onQuery={setDestQuery}
        cities={filtered}
        onPick={setDestCity}
      />
      <Footer />
    </Screen>
  );
}
