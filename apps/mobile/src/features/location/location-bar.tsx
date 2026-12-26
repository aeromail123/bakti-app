import Feather from '@expo/vector-icons/Feather';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';

import type { SavedLocation } from './location-store';

export const describeLocation = ({ source, accuracy }: SavedLocation) =>
  source === 'city' ? 'Dipilih manual' : accuracy === undefined ? 'Dari GPS' : `Dari GPS, ketelitian ±${accuracy >= 1000 ? `${Math.round(accuracy / 1000)} km` : `${Math.round(accuracy)} m`}`;

export const placeName = ({ district, name }: SavedLocation) => (district ? `Kec. ${district}, ${name}` : name);

/** Lokasi yang sedang dipakai; ditekan untuk menggantinya. */
export function LocationBar({ location }: { location: SavedLocation }) {
  return (
    <Link href="/tools/location" asChild>
      <Pressable aria-label={`Lokasi: ${placeName(location)}. Ganti lokasi`} style={styles.bar}>
        <Feather name="map-pin" size={20} color={colors.primary} />
        <View style={styles.text}>
          <Text variant="label">{placeName(location)}</Text>
          <Text variant="caption">{describeLocation(location)}</Text>
        </View>
        <Feather name="chevron-down" size={20} color={colors.textSecondary} />
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 60,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  text: { flex: 1, minWidth: 0 },
});
