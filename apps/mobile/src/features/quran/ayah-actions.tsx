import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { IconBadge, type IconName } from '@/components/ui/icon-badge';
import { Text } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';

type ActionProps = {
  icon: IconName;
  /** Tulisan pendek di bawah ikon. */
  caption: string;
  /** Kalimat lengkap untuk pembaca layar. */
  label: string;
  pressed?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function AyahAction({ icon, caption, label, pressed, disabled = false, onPress }: ActionProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      {...(pressed === undefined ? null : { 'aria-pressed': pressed })}
      disabled={disabled}
      onPress={onPress}
      style={[styles.action, pressed && styles.pressed, disabled && styles.disabled]}>
      <Feather name={icon} size={20} color={pressed ? colors.white : colors.primaryDark} />
      <Text variant="caption" style={[styles.caption, pressed && styles.pressedText]}>
        {caption}
      </Text>
    </Pressable>
  );
}

const GUIDE: readonly { icon: IconName; title: string; description: string }[] = [
  { icon: 'play', title: 'Putar', description: 'Mendengarkan bacaan qari mulai dari ayat ini. Ayat berikutnya diputar otomatis. Untuk berhenti, pakai tombol jeda di bawah layar.' },
  { icon: 'bookmark', title: 'Bookmark', description: 'Menyimpan ayat yang ingin kamu buka lagi. Semua ayat yang disimpan ada di halaman Al-Qur\'an, bagian Bookmark.' },
  { icon: 'flag', title: 'Terakhir dibaca', description: 'Menandai tempat kamu berhenti membaca. Nanti cukup tekan "Lanjutkan membaca" untuk kembali ke ayat ini. Hanya satu ayat yang bisa ditandai.' },
  { icon: 'check', title: 'Sudah hafal', description: 'Mencatat ayat yang sudah kamu hafal ke halaman Hafalan, lalu menjadwalkan waktu mengulangnya (murajaah).' },
];

export function AyahGuide() {
  return (
    <Card style={styles.guide}>
      <Text variant="subheading">Kegunaan tombol di setiap ayat</Text>
      {GUIDE.map(({ icon, title, description }) => (
        <View key={icon} style={styles.item}>
          <IconBadge name={icon} />
          <View style={styles.text}>
            <Text variant="label">{title}</Text>
            <Text variant="helper">{description}</Text>
          </View>
        </View>
      ))}
      <Text variant="helper">Tombol berwarna hijau tua berarti sudah aktif. Tekan sekali lagi untuk membatalkan Bookmark atau Sudah hafal.</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  action: { flex: 1, minWidth: 0, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: spacing.xs, padding: spacing.xs, borderRadius: radius.input },
  pressed: { backgroundColor: colors.primary },
  disabled: { opacity: 0.35 },
  caption: { textAlign: 'center', color: colors.primaryDark },
  pressedText: { color: colors.white },
  guide: { gap: spacing.lg, padding: spacing.xl },
  item: { flexDirection: 'row', gap: spacing.md },
  text: { flex: 1, minWidth: 0 },
});
