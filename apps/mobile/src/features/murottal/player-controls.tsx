import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { IconButton } from '@/components/ui/icon-button';
import { colors } from '@/constants/theme';
import { surahOf, type AyahRef } from '@/features/quran/surahs';

import { player, usePlayer } from './player';

export const ayahTitle = ({ surah, ayah }: AyahRef) => `${surahOf(surah)?.name ?? ''} · ${ayah === 0 ? 'Basmalah' : `Ayat ${ayah}`}`;

export function PlayButton({ size }: { size: number }) {
  const status = usePlayer((state) => state.status);
  const busy = status === 'playing' || status === 'loading';
  return (
    <View>
      <IconButton filled icon={busy ? 'pause' : 'play'} label={busy ? 'Jeda' : 'Putar'} size={size} onPress={player.toggle} />
      {status === 'loading' && (
        <View style={[StyleSheet.absoluteFill, styles.loading, { borderRadius: size / 2 }]}>
          <ActivityIndicator color={colors.white} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, pointerEvents: 'none' },
});
