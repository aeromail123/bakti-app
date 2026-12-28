import { useState } from 'react';
import { Platform, StyleSheet, Vibration, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { IconBadge, type IconName } from '@/components/ui/icon-badge';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { createDeviceStore } from '@/lib/device-store';

import { vibrationSupport, type VibrationSupport } from './vibration-support';

export function detectVibration(): VibrationSupport {
  if (Platform.OS === 'android') return 'ready';
  if (Platform.OS === 'ios') return 'apple'; // getaran bawaannya terlalu panjang untuk tiap hitungan
  return vibrationSupport({
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
    hasApi: 'vibrate' in navigator,
    touchFirst: window.matchMedia('(pointer: coarse)').matches,
  });
}

/** Di bawah sekitar 40 ms, motor getar di sebagian HP belum sempat bergerak. */
export const vibrateOnce = (reachedTarget: boolean) => Vibration.vibrate(reachedTarget ? 400 : 50);

const STEPS = [
  'Centang "Getar setiap hitungan", lalu tekan tombol "Coba getar" di atas.',
  'Matikan mode senyap dan mode Jangan Ganggu (Do Not Disturb).',
  'Buka Pengaturan HP, pilih "Suara & getaran", lalu nyalakan getaran, termasuk "Getaran sentuhan" atau "Umpan balik haptik". Nama menunya bisa sedikit berbeda di tiap merek.',
  'Matikan mode hemat baterai, karena sebagian HP mematikan getaran saat mode ini aktif.',
  'Buka BAKTI-QU dengan Chrome, Edge, atau Samsung Internet. Firefox tidak mendukung getar.',
];

const DEVICES: readonly { icon: IconName; title: string; text: string }[] = [
  { icon: 'smartphone', title: 'HP dan tablet Android', text: 'Bisa bergetar. Sebagian tablet tidak dilengkapi motor getar, sehingga tetap tidak bergetar walau pengaturannya sudah benar.' },
  { icon: 'slash', title: 'iPhone dan iPad', text: 'Belum bisa. Apple tidak mengizinkan situs web menggetarkan perangkatnya.' },
  { icon: 'monitor', title: 'Laptop dan komputer', text: 'Tidak bisa. Perangkat ini memang tidak dilengkapi motor getar bawaan.' },
];

const UNAVAILABLE: Record<Exclude<VibrationSupport, 'ready'>, string> = {
  browser: 'Browser ini tidak mendukung getar. Buka BAKTI-QU dengan Chrome, Edge, atau Samsung Internet di perangkat yang sama.',
  apple: 'Getar belum tersedia di iPhone dan iPad, karena Apple tidak mengizinkan situs web menggetarkan perangkatnya.',
  computer: 'Getar tidak tersedia di laptop dan komputer, karena perangkat ini tidak dilengkapi motor getar bawaan. Untuk memakainya, buka BAKTI-QU di HP Android.',
};

/** Panduan terbuka sampai pengguna menutupnya. */
const guideStore = createDeviceStore<boolean>('bakti.tasbih.guide', (raw) => (typeof raw === 'boolean' ? raw : null));

type Props = { support: VibrationSupport; checked: boolean; onChange: (checked: boolean) => void };

export function VibrationCard({ support, checked, onChange }: Props) {
  const { ready, value } = guideStore.use();
  const [tried, setTried] = useState(false);
  const open = ready && (value ?? true);

  if (support !== 'ready') {
    return (
      <Card style={styles.card}>
        <Text variant="subheading">Mode getar</Text>
        <Notice tone="info">{UNAVAILABLE[support]}</Notice>
        <Text variant="helper">Hitungan tasbih tetap berjalan seperti biasa tanpa getar.</Text>
      </Card>
    );
  }
  return (
    <Card style={styles.card}>
      <Text variant="subheading">Mode getar</Text>
      <Checkbox label="Getar setiap hitungan" checked={checked} onChange={onChange}>
        Getar setiap hitungan
      </Checkbox>
      <Text variant="helper">HP bergetar singkat di setiap hitungan, dan lebih lama saat targetmu tercapai.</Text>
      <Button
        title="Coba getar"
        variant="secondary"
        onPress={() => {
          Vibration.vibrate(400);
          setTried(true);
        }}
      />
      {tried && (
        <Notice tone="info">
          {open ? 'HP seharusnya baru saja bergetar. Kalau tidak terasa, ikuti langkah di bawah.' : 'HP seharusnya baru saja bergetar. Kalau tidak terasa, buka "Cara menyalakan getar".'}
        </Notice>
      )}
      {open && (
        <View style={styles.guide}>
          <Text variant="label">Cara menyalakan getar di HP atau tablet</Text>
          {STEPS.map((step, index) => (
            <View key={step} style={styles.row}>
              <Text variant="label">{index + 1}.</Text>
              <Text style={styles.text}>{step}</Text>
            </View>
          ))}
          <Text variant="label">Perangkat yang mendukung</Text>
          {DEVICES.map(({ icon, title, text }) => (
            <View key={title} style={styles.row}>
              <IconBadge name={icon} />
              <View style={styles.text}>
                <Text variant="label">{title}</Text>
                <Text variant="helper">{text}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
      <Button title={open ? 'Tutup panduan' : 'Cara menyalakan getar'} variant="secondary" onPress={() => guideStore.set(!open)} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  guide: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  text: { flex: 1, minWidth: 0 },
});
