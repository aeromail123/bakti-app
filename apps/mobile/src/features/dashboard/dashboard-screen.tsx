import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { GeometricPattern } from '@/components/brand/geometric-pattern';
import { ADULT_NAV } from '@/components/navigation/nav-items';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';
import { COMING_SOON } from '@/features/coming-soon/modules';
import { ProfileGate } from '@/features/profile/profile-gate';
import { useBreakpoint } from '@/lib/use-breakpoint';

const MODULES = ADULT_NAV.flatMap((item) => (item.href in COMING_SOON ? [{ ...item, ...COMING_SOON[item.href as keyof typeof COMING_SOON] }] : []));

/** Beranda. Ringkasan progres ditambahkan bersama modulnya, agar tidak menampilkan angka contoh. */
export function DashboardScreen() {
  const router = useRouter();
  const mobile = useBreakpoint() === 'mobile';
  return (
    <Screen>
      <ProfileGate>
        {(profile) => (
          <>
            <View style={styles.hero}>
              <GeometricPattern color="rgba(255, 255, 255, 0.12)" />
              <Text variant="label" style={styles.heroText}>
                Assalamu’alaikum,
              </Text>
              <Text variant="title" style={styles.heroTitle}>
                {profile.full_name}
              </Text>
              <Text style={styles.heroText}>Mari terus bertumbuh dalam kebaikan, selangkah demi selangkah.</Text>
            </View>
            <View style={styles.section}>
              <Text variant="subheading">Sedang disiapkan untukmu</Text>
              <View style={[styles.grid, mobile && styles.column]}>
                {MODULES.map((module) => (
                  <Card key={module.href} style={[styles.module, !mobile && styles.moduleWide]}>
                    <ListRow
                      link
                      icon={module.icon}
                      title={module.label}
                      description={module.summary}
                      trailing={<Tag>Segera</Tag>}
                      onPress={() => router.navigate(module.href)}
                    />
                  </Card>
                ))}
              </View>
            </View>
          </>
        )}
      </ProfileGate>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.xs, padding: spacing.xl, borderRadius: radius.panel, overflow: 'hidden', backgroundColor: colors.primaryDark },
  heroTitle: { color: colors.white },
  heroText: { maxWidth: 480, color: colors.white },
  section: { gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  column: { flexDirection: 'column', flexWrap: 'nowrap' },
  module: { padding: spacing.sm },
  moduleWide: { flexGrow: 1, flexBasis: 270 },
});
