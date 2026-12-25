import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { IconBadge, type IconName } from '@/components/ui/icon-badge';
import { Text } from '@/components/ui/text';
import { APP_NAME } from '@/constants/brand';
import { spacing } from '@/constants/theme';
import { AuthLayout } from '@/features/auth/components/auth-layout';

import { welcomeStore } from './welcome-store';

const POINTS: { icon: IconName; title: string; description: string }[] = [
  { icon: 'book-open', title: 'Belajar', description: 'Adab, akhlak, dan kisah yang ditinjau sebelum terbit' },
  { icon: 'trending-up', title: 'Bertumbuh', description: 'Jaga kebiasaan baik dan tulis refleksi pribadimu' },
  { icon: 'heart', title: 'Bersama keluarga', description: 'Rencanakan kegiatan dan saling mengapresiasi' },
];

export function WelcomeScreen() {
  const router = useRouter();
  useEffect(() => welcomeStore.set(true), []);
  return (
    <AuthLayout title={`Selamat Datang di ${APP_NAME}`} subtitle="Teman untuk tumbuh dalam akhlak, ibadah, dan bakti kepada orang tua.">
      {POINTS.map(({ icon, title, description }) => (
        <View key={title} style={styles.point}>
          <IconBadge name={icon} />
          <View style={styles.text}>
            <Text variant="label">{title}</Text>
            <Text variant="helper">{description}</Text>
          </View>
        </View>
      ))}
      <Button title="Buat akun" arrow onPress={() => router.navigate('/register')} />
      <Button title="Saya sudah punya akun" variant="secondary" onPress={() => router.navigate('/login')} />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  point: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1, minWidth: 0 },
});
