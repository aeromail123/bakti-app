import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { signOut } from '@/features/auth/services/auth-service';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types/database';

/** Halaman awal setelah masuk. Isi modul menyusul; setiap role baru mendapat tampilan sendiri di sini. */
export function DashboardScreen() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Data diperiksa server lewat RLS. Mengubah state di browser tidak membuka data siapa pun.
  const load = useCallback(async () => {
    if (!userId) return;
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (error || !data) setMessage('Profil belum bisa dimuat. Periksa koneksi, lalu coba lagi.');
    else {
      setMessage(null);
      setProfile(data);
    }
  }, [userId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state diisi setelah data diterima
    void load();
  }, [load]);

  const logout = async () => {
    const failure = await signOut();
    if (failure) setMessage(failure.message);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Logo width={96} />
        {message && <Notice tone="error">{message}</Notice>}
        {message && !profile && <Button variant="secondary" title="Coba lagi" onPress={load} />}
        {!profile && !message && <ActivityIndicator size="large" color={colors.primary} />}
        {profile?.role === 'parent' && (
          <View style={styles.card}>
            <Text variant="title">Assalamu’alaikum, {profile.full_name}</Text>
            <Text>Akun orang tuamu sudah aktif. Profil anak dan aktivitas kebaikan akan hadir di halaman ini.</Text>
          </View>
        )}
        <Button variant="secondary" title="Keluar" onPress={logout} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', padding: spacing.xl, gap: spacing.xl },
  card: { gap: spacing.sm, padding: spacing.xl, borderRadius: radius.card, backgroundColor: colors.greenLight },
});
