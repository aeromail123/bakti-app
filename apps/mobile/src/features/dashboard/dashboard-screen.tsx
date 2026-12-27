import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { GeometricPattern } from '@/components/brand/geometric-pattern';
import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { ProgressRing } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { Tile, TileGrid } from '@/components/ui/tile';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { DailyWisdom } from '@/features/devotions/daily-wisdom';
import { fetchGoals } from '@/features/goals/goal-service';
import { fetchHabits } from '@/features/habits/habit-service';
import { ContentList } from '@/features/learning/content-list';
import { fetchContents } from '@/features/learning/learning-service';
import { fetchMissions } from '@/features/missions/mission-service';
import { NotificationBell } from '@/features/notifications/notification-bell';
import { NextPrayerCard } from '@/features/prayer/next-prayer-card';
import { addDays, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import { useBreakpoint } from '@/lib/use-breakpoint';

async function fetchToday(today: string) {
  const [habits, goals, allMissions] = await Promise.all([fetchHabits(today, addDays(today, 1)), fetchGoals(today), fetchMissions(today)]);
  const missions = allMissions.filter((mission) => mission.period === 'daily');
  return {
    habits: { done: habits.filter((habit) => habit.doneOn.has(today)).length, total: habits.length },
    missions: { done: missions.filter((mission) => mission.done).length, total: missions.length },
    goals: { done: goals.filter((goal) => goal.amount >= goal.target).length, total: goals.length },
  };
}

const fetchRecommended = () => fetchContents({ limit: 3 });

/** Beranda: ringkasan dari data pengguna sendiri. */
export function DashboardScreen() {
  const { profile } = useAccount();
  const wide = useBreakpoint() === 'desktop';
  const today = todayIso();
  const progress = useAsync(useCallback(() => fetchToday(today), [today]));
  const recommended = useAsync(fetchRecommended);

  return (
    <Screen>
      <View style={styles.hero}>
        <GeometricPattern color="rgba(255, 255, 255, 0.12)" />
        <NotificationBell />
        <Text variant="label" style={styles.heroText}>
          Assalamu’alaikum,
        </Text>
        <Text variant="title" style={styles.heroTitle}>
          {profile.full_name}
        </Text>
        <Text style={styles.heroText}>Mari terus bertumbuh dalam kebaikan, selangkah demi selangkah.</Text>
      </View>
      <NextPrayerCard />
      <TileGrid>
        <Tile compact href="/tools/quran" icon="book-open" title="Al-Qur'an" />
        <Tile compact href="/tools/prayer" icon="clock" title="Shalat" />
        <Tile compact href="/tools/qibla" icon="compass" title="Kiblat" />
        <Tile compact href="/tools/tasbih" icon="plus-circle" title="Tasbih" />
        <Tile compact href="/tools/doa" icon="message-circle" title="Doa" />
        <Tile compact href="/growth/planner" icon="sun" title="Planner" />
      </TileGrid>
      <DailyWisdom />
      <View style={wide ? styles.columns : styles.stack}>
        <View style={wide && styles.column}>
          <Card>
            <AsyncView state={progress}>{(data) => <TodaySummary {...data} />}</AsyncView>
          </Card>
        </View>
        <View style={wide && styles.column}>
          <Card>
            <Text variant="subheading">Materi terbaru</Text>
            <AsyncView state={recommended}>
              {(items) =>
                items.length ? (
                  <ContentList contents={items} />
                ) : (
                  <Text variant="helper" style={styles.empty}>
                    Materi akan muncul di sini setelah selesai ditinjau.
                  </Text>
                )
              }
            </AsyncView>
          </Card>
        </View>
      </View>
    </Screen>
  );
}

type Count = { done: number; total: number };

function TodaySummary({ habits, goals, missions }: Record<'habits' | 'goals' | 'missions', Count>) {
  const router = useRouter();
  const { summary } = useAccount();
  return (
    <>
      <View style={styles.summary}>
        <ProgressRing value={habits.done} max={habits.total} size={84} label="Kebiasaan hari ini" />
        <View style={styles.summaryText}>
          <Text variant="subheading">Hari ini</Text>
          <Text variant="helper">
            {habits.total ? `${habits.done} dari ${habits.total} kebiasaan selesai` : 'Belum ada kebiasaan yang dijaga'}
          </Text>
        </View>
      </View>
      <ListRow
        link
        icon="check-square"
        title={habits.total ? 'Lihat kebiasaan' : 'Mulai satu kebiasaan'}
        onPress={() => router.navigate(habits.total ? '/activities' : '/activities/habit/new')}
      />
      <ListRow
        link
        icon="flag"
        title="Misi hari ini"
        description={missions.total ? `${missions.done} dari ${missions.total} selesai` : undefined}
        onPress={() => router.navigate('/activities/missions')}
      />
      <ListRow
        link
        icon="target"
        title="Target pribadi"
        description={goals.total ? `${goals.done} dari ${goals.total} tercapai` : 'Tentukan targetmu sendiri'}
        onPress={() => router.navigate('/growth/goals')}
      />
      {(summary.is_parent || summary.age_group === 'teen') && <ListRow link icon="heart" title="Keluarga" description="Kegiatan dan apresiasi bersama" onPress={() => router.navigate('/family')} />}
      <ListRow
        link
        icon="edit-3"
        title="Refleksi hari ini"
        description="Beberapa menit untuk melihat ke dalam diri"
        onPress={() => router.navigate('/activities/journal/write?kind=daily')}
      />
    </>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.xs, padding: spacing.xl, borderRadius: radius.panel, overflow: 'hidden', backgroundColor: colors.primaryDark },
  heroTitle: { color: colors.white },
  heroText: { maxWidth: 480, color: colors.white },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xl },
  column: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
  stack: { gap: spacing.xl },
  summary: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.sm },
  summaryText: { flex: 1 },
  empty: { paddingVertical: spacing.lg },
});
