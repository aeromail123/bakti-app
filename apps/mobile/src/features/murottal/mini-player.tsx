import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';
import { colors, spacing } from '@/constants/theme';
import { surahOf } from '@/features/quran/surahs';

import { player, usePlayer } from './player';
import { findQari } from './qaris';
import { ayahLabel, ayahTitle, PlayButton } from './player-controls';

/** Bilah pemutar di bawah semua halaman; hanya tampil saat ada bacaan. */
export function MiniPlayer() {
  const current = usePlayer((state) => state.current);
  const status = usePlayer((state) => state.status);
  const qari = usePlayer((state) => state.qari);
  if (!current) return null;
  return (
    <View role="region" aria-label="Pemutar murottal" style={styles.bar}>
      <Link href="/tools/murottal/player" asChild>
        <Pressable aria-label={`Buka pemutar, ${ayahTitle(current)}`} style={styles.text}>
          <Text variant="label" numberOfLines={1}>
            {surahOf(current.surah)?.name}
          </Text>
          <Text variant="caption" numberOfLines={1}>
            {status === 'error' ? 'Audio gagal dimuat. Tekan putar untuk mencoba lagi.' : `${ayahLabel(current)} · ${findQari(qari).label}`}
          </Text>
        </Pressable>
      </Link>
      <IconButton icon="skip-back" label="Ayat sebelumnya" onPress={() => player.skip(-1)} />
      <PlayButton size={44} />
      <IconButton icon="skip-forward" label="Ayat berikutnya" onPress={() => player.skip(1)} />
      <IconButton icon="x" label="Tutup pemutar" onPress={player.stop} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.greenLight,
  },
  text: { flex: 1, minWidth: 0, minHeight: 44, justifyContent: 'center' },
});
