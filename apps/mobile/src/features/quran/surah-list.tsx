import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { colors, radius, spacing } from '@/constants/theme';

import { ArabicText } from './arabic-text';
import { searchSurahs, type Surah } from './surahs';

type Props = {
  onPress: (surah: Surah) => void;
  /** Menggantikan jumlah ayat. */
  detail?: (surah: Surah) => string;
  trailing?: (surah: Surah) => ReactNode;
};

/** Daftar 114 surah dengan pencarian. */
export function SurahList({ onPress, detail = ({ ayahs }) => `${ayahs} ayat`, trailing }: Props) {
  const [query, setQuery] = useState('');
  const surahs = searchSurahs(query);
  return (
    <>
      <TextField label="Cari surah" icon="search" value={query} onChangeText={setQuery} hint="Nama atau nomor surah" maxLength={30} />
      {surahs.length === 0 && <StateView icon="search" title="Surah tidak ditemukan" message="Coba ejaan lain atau tulis nomornya." />}
      <View>
        {surahs.map((surah) => (
          <View key={surah.number} style={styles.row}>
            <Pressable role="button" aria-label={`${surah.name}, ${detail(surah)}`} onPress={() => onPress(surah)} style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
              <View style={styles.number}>
                <Text variant="label" style={styles.numberText}>
                  {surah.number}
                </Text>
              </View>
              <View style={styles.text}>
                <Text variant="label">{surah.name}</Text>
                <Text variant="helper">{detail(surah)}</Text>
              </View>
              <ArabicText size={20} color={colors.primaryDark}>
                {surah.arabic}
              </ArabicText>
            </Pressable>
            {trailing?.(surah)}
          </View>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: colors.border },
  main: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.input },
  pressed: { backgroundColor: colors.greenLight },
  number: { width: 40, height: 40, borderRadius: radius.input, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenLight },
  numberText: { color: colors.primaryDark },
  text: { flex: 1, minWidth: 0 },
});
