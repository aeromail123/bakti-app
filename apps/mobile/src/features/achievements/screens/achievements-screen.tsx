import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { IconBadge } from '@/components/ui/icon-badge';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { formatDateLong, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';

import { GrowthTree } from '../growth-tree';
import { fetchAchievements, METRICS, type Achievements, type EarnedBadge } from '../achievement-service';

export function AchievementsScreen() {
  const state = useAsync(fetchAchievements);
  return (
    <Screen title="Pencapaian" subtitle="Catatan langkahmu sendiri, bukan ukuran keimanan dan tidak dibandingkan dengan siapa pun." back="/growth" width="reading">
      <AsyncView state={state}>{(data) => <Summary {...data} />}</AsyncView>
    </Screen>
  );
}

function Summary({ metrics, steps, badges, level, next }: Achievements) {
  const from = level?.min_steps ?? 0;
  return (
    <>
      <Card style={styles.card}>
        <GrowthTree level={level?.level ?? 1} name={level?.name ?? ''} />
        <Text variant="helper">Level {level?.level ?? 1}</Text>
        <Text variant="title">{level?.name}</Text>
        <Text>{steps} langkah tercatat. Pohonmu tidak layu saat kamu beristirahat.</Text>
        {next && (
          <>
            <ProgressBar value={steps - from} max={next.min_steps - from} label={`Menuju ${next.name}`} />
            <Text variant="helper">
              {next.min_steps - steps} langkah lagi menuju {next.name}
            </Text>
          </>
        )}
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Langkahmu</Text>
        <View style={styles.metrics}>
          {METRICS.map(({ value, label }) => (
            <View key={value} style={styles.metric}>
              <Text variant="title">{metrics[value]}</Text>
              <Text variant="helper">{label}</Text>
            </View>
          ))}
        </View>
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Badge</Text>
        {badges.map((badge) => (
          <BadgeRow key={badge.id} badge={badge} current={metrics[badge.metric]} />
        ))}
      </Card>
    </>
  );
}

function BadgeRow({ badge, current }: { badge: EarnedBadge; current: number }) {
  return (
    <View style={styles.badge}>
      <IconBadge name={badge.awarded_at ? 'award' : 'lock'} />
      <View style={styles.badgeText}>
        <Text variant="label">{badge.name}</Text>
        <Text variant="helper">{badge.description}</Text>
        {badge.awarded_at ? (
          <Text variant="helper">Diraih {formatDateLong(todayIso(new Date(badge.awarded_at)))}</Text>
        ) : (
          <ProgressBar value={current} max={badge.threshold} label={`Kemajuan ${badge.name}`} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.xl },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.lg },
  metric: { width: '33.33%' },
  badge: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.sm },
  badgeText: { flex: 1, minWidth: 0, gap: spacing.xs },
});
