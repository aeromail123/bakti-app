import { Redirect, useRouter } from 'expo-router';
import { ActivityIndicator } from 'react-native';

import { Button } from '@/components/ui/button';
import { colors } from '@/constants/theme';

import { AuthLayout } from '../components/auth-layout';
import { useEmailLink } from '../hooks/use-email-link';

/** Tujuan tautan verifikasi email. */
export function AuthCallbackScreen() {
  const router = useRouter();
  const status = useEmailLink();

  if (status === 'valid') return <Redirect href="/" />;
  if (status === 'checking') {
    return (
      <AuthLayout title="Memverifikasi Email" subtitle="Mohon tunggu sebentar.">
        <ActivityIndicator size="large" color={colors.primary} />
      </AuthLayout>
    );
  }
  // Tautan yang dibuka di browser berbeda tetap memverifikasi email, tetapi tidak bisa langsung masuk.
  return (
    <AuthLayout
      title="Silakan Masuk"
      subtitle="Emailmu mungkin sudah terverifikasi. Coba masuk; bila belum, kamu bisa meminta tautan baru di sana.">
      <Button title="Ke halaman masuk" onPress={() => router.replace('/')} />
    </AuthLayout>
  );
}
