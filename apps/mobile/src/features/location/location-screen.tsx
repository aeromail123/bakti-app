import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { ListRow } from '@/components/ui/list-row';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';

import { searchCities, type City } from './cities';
import { describeLocation } from './location-bar';
import { detectLocation, PROBLEM_MESSAGES, saveCity, type LocationProblem } from './location-service';
import { locationStore } from './location-store';

export function LocationScreen() {
  const router = useRouter();
  const { value: current } = locationStore.use();
  const [query, setQuery] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [problem, setProblem] = useState<LocationProblem | null>(null);
  const results = searchCities(query);

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/tools'));
  const detect = async () => {
    setDetecting(true);
    setProblem(null);
    const result = await detectLocation({ ask: true });
    setDetecting(false);
    setProblem(result);
    if (!result) leave();
  };
  const choose = (city: City) => {
    saveCity(city);
    leave();
  };

  return (
    <Screen title="Lokasi" subtitle="Untuk menghitung waktu shalat dan arah kiblat." back="/tools" width="form">
      <Card style={styles.card}>
        <Text variant="subheading">Lokasi otomatis</Text>
        <Text variant="helper">Browser atau perangkat akan meminta izinmu. Lokasi disimpan di perangkat ini saja, dibulatkan sekitar 1 km.</Text>
        {problem && <Notice tone="error">{PROBLEM_MESSAGES[problem]}</Notice>}
        <Button title="Gunakan lokasi saya" loading={detecting} onPress={() => void detect()} />
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Pilih kota di Indonesia</Text>
        <TextField label="Cari nama kota" icon="search" value={query} onChangeText={setQuery} autoCorrect={false} />
        {results.map((city) => (
          <ListRow key={`${city.name}-${city.province}`} icon="map-pin" title={city.name} description={city.province} onPress={() => choose(city)} />
        ))}
        {query.trim() !== '' && results.length === 0 && (
          <Text variant="helper">Kota tidak ditemukan. Coba nama kota terdekat, atau gunakan lokasi otomatis.</Text>
        )}
        <Text variant="caption">Untuk luar Indonesia, gunakan lokasi otomatis. Data kota: GeoNames (CC BY 4.0).</Text>
      </Card>
      {current && (
        <Card style={styles.card}>
          <Text variant="subheading">Tersimpan di perangkat ini</Text>
          <Text>{current.name}</Text>
          <Text variant="helper">{describeLocation(current)}</Text>
          <ConfirmButton
            title="Hapus lokasi"
            question="Hapus lokasi?"
            message="Waktu shalat dan arah kiblat tidak tampil sampai kamu mengatur lokasi lagi."
            confirmLabel="Ya, hapus"
            danger
            onConfirm={async () => {
              locationStore.set(null);
              return null;
            }}
          />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md } });
