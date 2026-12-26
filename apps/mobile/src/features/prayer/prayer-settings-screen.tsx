import { StyleSheet } from 'react-native';

import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { RadioGroup } from '@/components/ui/radio-group';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';

import { savePrayerSettings, usePrayerSettings } from './prayer-settings-store';
import { METHODS, type MethodKey } from './prayer-times';

const KEYS = Object.keys(METHODS) as MethodKey[];
const ASR = ['shafi', 'hanafi'] as const;

/** Pilihan langsung tersimpan di perangkat. */
export function PrayerSettingsScreen() {
  const settings = usePrayerSettings();
  return (
    <Screen title="Metode dan Pengingat" subtitle="Pilihan langsung tersimpan di perangkat ini." back="/tools/prayer" width="form">
      <Card style={styles.card}>
        <Text variant="subheading">Metode perhitungan</Text>
        <Text variant="helper">Di Indonesia, gunakan Kemenag RI. Di negara lain, pilih yang dipakai masjid setempat.</Text>
        <RadioGroup
          label="Metode perhitungan"
          options={KEYS.map((key) => METHODS[key].label)}
          value={KEYS.indexOf(settings.method)}
          onChange={(index) => savePrayerSettings({ ...settings, method: KEYS[index] ?? 'kemenag' })}
        />
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Awal waktu Ashar</Text>
        <RadioGroup
          label="Awal waktu Ashar"
          options={['Syafi’i, Maliki, dan Hanbali', 'Hanafi (lebih akhir)']}
          value={ASR.indexOf(settings.asr)}
          onChange={(index) => savePrayerSettings({ ...settings, asr: ASR[index] ?? 'shafi' })}
        />
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Pengingat shalat</Text>
        <Notice tone="info">Belum tersedia. Hitung mundur hanya berjalan selama aplikasi terbuka.</Notice>
        <Text variant="helper">Pengingat yang tepat waktu membutuhkan aplikasi Android atau iOS, yang masih disiapkan. Sementara ini, gunakan alarm di HP-mu.</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md } });
