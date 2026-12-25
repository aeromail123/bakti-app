import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/dialog';
import { ListRow } from '@/components/ui/list-row';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { colors, fonts, spacing } from '@/constants/theme';
import { signOut } from '@/features/auth/services/auth-service';
import { formatDateLong } from '@/lib/date';

import { useAccount } from '../hooks/use-account';

export function ProfileScreen() {
  const router = useRouter();
  const { email, profile, summary } = useAccount();
  const teen = summary.age_group === 'teen';
  const [confirming, setConfirming] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logout = async () => {
    setLeaving(true);
    const failure = await signOut(); // bila berhasil, root layout berpindah ke halaman masuk
    setLeaving(false);
    setConfirming(false);
    setError(failure?.message ?? null);
  };

  return (
    <Screen title="Profil" width="reading">
      {error && <Notice tone="error">{error}</Notice>}
      <Card style={styles.identity}>
        <View aria-hidden style={styles.avatar}>
          <Text style={styles.initial}>{profile.full_name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.details}>
          <Text variant="subheading">{profile.full_name}</Text>
          <Text variant="helper">{email}</Text>
          {profile.phone && <Text variant="helper">{profile.phone}</Text>}
          {profile.birth_date && <Text variant="helper">Lahir {formatDateLong(profile.birth_date)}</Text>}
        </View>
      </Card>
      <Card>
        <ListRow
          link
          icon="heart"
          title={teen || summary.is_parent ? 'Keluarga' : 'Mode Orang Tua'}
          description={
            teen
              ? 'Kegiatan dan apresiasi bersama keluarga'
              : summary.is_parent
                ? 'Anak, kegiatan, dan apresiasi'
                : 'Dampingi anak dan rencanakan kegiatan keluarga'
          }
          onPress={() => router.push('/family')}
        />
      </Card>
      {summary.permissions.length > 0 && (
        <Card>
          <ListRow link icon="settings" title="Panel pengelola" description="Materi, tinjauan, dan role" onPress={() => router.push('/admin')} />
        </Card>
      )}
      <Card>
        <ListRow link icon="edit-2" title="Ubah profil" description="Nama dan nomor handphone" onPress={() => router.push('/profile/edit')} />
        <ListRow link icon="bell" title="Notifikasi" description="Pilih yang ingin kamu terima" onPress={() => router.push('/profile/notifications')} />
        <ListRow link icon="lock" title="Ganti password" onPress={() => router.push('/profile/password')} />
        <ListRow link icon="help-circle" title="Bantuan" description="Jawaban untuk pertanyaan umum" onPress={() => router.push('/profile/help')} />
        <ListRow link icon="file-text" title="Syarat & Ketentuan" onPress={() => router.push('/legal/terms')} />
        <ListRow link icon="shield" title="Kebijakan Privasi" onPress={() => router.push('/legal/privacy')} />
        <ListRow icon="log-out" title="Keluar" onPress={() => setConfirming(true)} />
        <ListRow
          link
          icon="trash-2"
          title="Hapus akun"
          description="Menghapus akun dan seluruh datamu"
          onPress={() => router.push('/profile/delete')}
        />
      </Card>
      <ConfirmDialog
        visible={confirming}
        title="Keluar dari akun?"
        message="Kamu perlu memasukkan email dan password untuk masuk kembali."
        confirmLabel="Ya, keluar"
        loading={leaving}
        onConfirm={logout}
        onCancel={() => setConfirming(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryDark },
  initial: { fontFamily: fonts.heading, fontSize: 26, lineHeight: 34, color: colors.white },
  details: { flex: 1 },
});
