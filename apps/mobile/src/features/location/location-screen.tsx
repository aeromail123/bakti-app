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

import { describeLocation, placeName } from './location-bar';
import { detectLocation, PROBLEM_MESSAGES, ROUGH_ACCURACY_M, saveRegency } from './location-service';
import { locationStore } from './location-store';
import type { LocationProblem } from './position';
import { searchRegencies, type Regency } from './regencies';

export function LocationScreen() {
  const router = useRouter();
  const { value: current } = locationStore.use();
  const [query, setQuery] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [problem, setProblem] = useState<LocationProblem | null>(null);
  const results = searchRegencies(query);
  const rough = current?.source === 'gps' && (current.accuracy ?? 0) > ROUGH_ACCURACY_M;

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/tools'));
  const detect = async () => {
    setDetecting(true);
    setProblem(null);
    const result = await detectLocation({ ask: true });
    setDetecting(false);
    setProblem(result);
  };
  const choose = (regency: Regency) => {
    saveRegency(regency);
    leave();
  };

  return (
    <Screen title="Lokasi" subtitle="Untuk menghitung waktu shalat dan arah kiblat." back="/tools" width="form">
      {current && (
        <Card style={styles.card}>
          <Text variant="subheading">Lokasi yang dipakai</Text>
          <Text variant="label">{[placeName(current), current.province].filter(Boolean).join(', ')}</Text>
          <Text variant="helper">
            {describeLocation(current)}. Koordinat {current.latitude.toLocaleString('id-ID')} dan {current.longitude.toLocaleString('id-ID')}.
          </Text>
          {rough && (
            <Notice tone="info">
              Perangkat hanya memberi perkiraan kasar. Nyalakan GPS dan izinkan lokasi yang tepat atau presisi, lalu coba lagi di dekat jendela atau di luar ruangan.
            </Notice>
          )}
          <Button title="Pakai lokasi ini" onPress={leave} />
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
      <Card style={styles.card}>
        <Text variant="subheading">Lokasi otomatis</Text>
        <Text variant="helper">Browser atau perangkat akan meminta izinmu. Bisa perlu beberapa detik sampai GPS teliti. Lokasi disimpan di perangkat ini saja, dibulatkan sekitar 100 m.</Text>
        {problem && <Notice tone="error">{PROBLEM_MESSAGES[problem]}</Notice>}
        <Button title={current?.source === 'gps' ? 'Perbarui lokasi' : 'Gunakan lokasi saya'} loading={detecting} onPress={() => void detect()} />
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Pilih kabupaten atau kota</Text>
        <TextField label="Cari kabupaten atau kota" icon="search" value={query} onChangeText={setQuery} autoCorrect={false} />
        {results.map((regency) => (
          <ListRow
            key={regency.code}
            icon="map-pin"
            title={regency.name}
            description={[regency.capital && `Ibu kota ${regency.capital}`, regency.province].filter(Boolean).join(', ')}
            onPress={() => choose(regency)}
          />
        ))}
        {query.trim() !== '' && results.length === 0 && (
          <Text variant="helper">Tidak ditemukan. Coba nama kabupaten atau ibu kotanya, bukan nama kecamatan.</Text>
        )}
        <Text variant="caption">Untuk luar Indonesia, gunakan lokasi otomatis.</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md } });
