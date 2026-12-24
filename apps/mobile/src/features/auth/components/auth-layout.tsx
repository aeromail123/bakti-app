import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/brand/logo';
import { CornerDecor, Waves } from '@/components/brand/waves';
import { BackButton } from '@/components/ui/back-button';
import { Text } from '@/components/ui/text';
import { TAGLINE } from '@/constants/brand';
import { colors, contentWidth, radius, shadows, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/lib/use-breakpoint';

type Props = { title: string; subtitle: ReactNode; children: ReactNode; showBack?: boolean };

/**
 * Kerangka semua layar autentikasi.
 * Mobile: satu kolom. Tablet & desktop: identitas BAKTI-QU di kiri, kartu form di kanan.
 */
export function AuthLayout({ title, subtitle, children, showBack = false }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const breakpoint = useBreakpoint();

  const form = (
    <>
      <View style={styles.heading}>
        <Text variant="title" style={styles.center}>
          {title}
        </Text>
        <Text style={[styles.center, styles.subtitle]}>{subtitle}</Text>
      </View>
      {children}
    </>
  );

  if (breakpoint === 'mobile') {
    return (
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <CornerDecor size={Math.min(240, width * 0.5)} />
          <View style={[styles.mobileContent, { paddingTop: insets.top + spacing.xl }, width < 360 && styles.narrow]}>
            <Logo size={64} />
            {showBack && <BackButton fallback="/login" style={[styles.mobileBack, { top: insets.top + spacing.lg }]} />}
            <View style={styles.mobileForm}>{form}</View>
          </View>
          <Waves />
          <View style={{ height: insets.bottom, backgroundColor: colors.primary }} />
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.screen}>
      <CornerDecor size={Math.min(360, height * 0.5)} />
      <View style={styles.wideWaves}>
        <Waves height={height * 0.24} />
      </View>
      <View style={styles.wide}>
        <View style={styles.brand}>
          <Logo size={Math.min(132, height * 0.2, width * 0.13)} />
          <Text style={[styles.center, styles.tagline]}>{TAGLINE}</Text>
        </View>
        <ScrollView style={styles.wideScroll} contentContainerStyle={styles.wideScrollContent} keyboardShouldPersistTaps="handled">
          <View style={[styles.card, breakpoint === 'tablet' && styles.cardCompact]}>
            {showBack && <BackButton fallback="/login" style={styles.cardBack} />}
            {form}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  center: { textAlign: 'center' },
  heading: { gap: spacing.xs, marginBottom: spacing.xs },
  subtitle: { color: colors.textSecondary },
  scroll: { flexGrow: 1 },
  mobileContent: { flexGrow: 1, alignItems: 'center', gap: spacing.xl, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  narrow: { paddingHorizontal: spacing.lg },
  mobileForm: { width: '100%', maxWidth: contentWidth.form, gap: spacing.lg },
  mobileBack: { position: 'absolute', left: spacing.lg },
  wideWaves: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  wide: { flex: 1, flexDirection: 'row' },
  brand: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.lg },
  tagline: { fontSize: 17, lineHeight: 26 },
  wideScroll: { flexGrow: 0, flexShrink: 0, width: '55%' },
  wideScrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  card: {
    width: '100%',
    maxWidth: contentWidth.form,
    gap: spacing.lg,
    padding: spacing.xxl,
    borderRadius: radius.panel,
    backgroundColor: colors.white,
    boxShadow: shadows.raised,
  },
  cardCompact: { padding: spacing.xl },
  cardBack: { marginBottom: -spacing.sm },
});
