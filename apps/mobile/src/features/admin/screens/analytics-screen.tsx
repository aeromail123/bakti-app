import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { formatDateLong } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import type { AdminStats } from '@/types/database';

import { fetchStats, STATUSES } from '../admin-service';

export function AnalyticsScreen() {
  const state = useAsync(fetchStats);
  return (
    <Screen title="Analitik" subtitle="Angka gabungan dari database, tanpa data perorangan.">
      <AsyncView state={state}>{(stats) => <Stats stats={stats} />}</AsyncView>
    </Screen>
  );
}

type Row = { key: string; label: string; value: number };

function Stats({ stats }: { stats: AdminStats }) {
  return (
    <>
      <Tiles
        title="Pengguna"
        items={[
          ['Total akun', stats.users],
          ['Dewasa', stats.adults],
          ['Remaja', stats.teens],
          ['Orang tua', stats.parents],
          ['Anak tanpa akun', stats.managed_children],
        ]}
      />
      <Tiles
        title="Kegiatan 30 hari terakhir"
        items={[
          ['Pengguna aktif', stats.active_users],
          ['Materi selesai', stats.lessons],
          ['Kuis dikerjakan', stats.quizzes],
          ['Misi selesai', stats.missions],
        ]}
      />
      <Bars title="Pendaftaran per pekan" rows={stats.growth.map(({ week_start, users }) => ({ key: week_start, label: formatDateLong(week_start), value: users }))} />
      <Bars title="Materi menurut status" rows={STATUSES.map(({ value, label }) => ({ key: value, label, value: stats.contents[value] ?? 0 }))} />
      <Bars title="Materi paling banyak diselesaikan (30 hari)" rows={stats.top_contents.map(({ id, title, completed }) => ({ key: id, label: title, value: completed }))} />
      <Bars title="Misi paling banyak diselesaikan (30 hari)" rows={stats.top_missions.map(({ id, title, completed }) => ({ key: id, label: title, value: completed }))} />
    </>
  );
}

function Tiles({ title, items }: { title: string; items: [string, number][] }) {
  return (
    <Card style={styles.card}>
      <Text variant="subheading">{title}</Text>
      <View style={styles.tiles}>
        {items.map(([label, value]) => (
          <View key={label} style={styles.tile}>
            <Text variant="title">{value}</Text>
            <Text variant="helper">{label}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

function Bars({ title, rows }: { title: string; rows: Row[] }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <Card style={styles.card}>
      <Text variant="subheading">{title}</Text>
      {rows.length === 0 && <Text variant="helper">Belum ada data.</Text>}
      {rows.map((row) => (
        <View key={row.key} style={styles.group}>
          <View style={styles.row}>
            <Text variant="helper" style={styles.label}>
              {row.label}
            </Text>
            <Text variant="label">{row.value}</Text>
          </View>
          <ProgressBar value={row.value} max={max} label={row.label} />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.xl },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  tile: { minWidth: 120 },
  group: { gap: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.md },
  label: { flex: 1 },
});
