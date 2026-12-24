import Feather from '@expo/vector-icons/Feather';
import { useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, shadows } from '@/constants/theme';

/** Kembali ke halaman sebelumnya, atau ke `fallback` bila halaman dibuka langsung dari tautan. */
export function BackButton({ fallback, style }: { fallback: Href; style?: StyleProp<ViewStyle> }) {
  const router = useRouter();
  return (
    <Pressable
      role="button"
      aria-label="Kembali"
      onPress={() => (router.canGoBack() ? router.back() : router.replace(fallback))}
      style={({ pressed }) => [styles.button, style, pressed && styles.pressed]}>
      <Feather name="arrow-left" size={22} color={colors.primaryDark} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    boxShadow: shadows.card,
  },
  pressed: { backgroundColor: colors.greenLight },
});
