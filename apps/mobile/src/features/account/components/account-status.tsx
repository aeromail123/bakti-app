import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { LoadingView, StateView } from '@/components/ui/state-view';
import { colors, spacing } from '@/constants/theme';
import { signOut } from '@/features/auth/services/auth-service';

export function AccountLoadingScreen() {
  return (
    <View style={styles.screen}>
      <LoadingView label="Memuat akun" />
    </View>
  );
}

export function AccountErrorScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={styles.screen}>
      <StateView
        icon="wifi-off"
        title="Akun belum bisa dimuat"
        message="Periksa koneksi internetmu, lalu coba lagi."
        action={{ label: 'Coba lagi', onPress: onRetry }}
      />
      <Button title="Keluar" variant="secondary" onPress={() => void signOut()} />
    </View>
  );
}

export function AccessPausedScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={styles.screen}>
      <StateView
        icon="pause-circle"
        title="Akunmu sedang dijeda"
        message="Orang tuamu menjeda izin akun ini. Catatanmu tetap aman. Bicarakan dengan orang tuamu untuk mengaktifkannya lagi."
        action={{ label: 'Periksa lagi', onPress: onRetry }}
      />
      <Button title="Keluar" variant="secondary" onPress={() => void signOut()} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.cream },
});
