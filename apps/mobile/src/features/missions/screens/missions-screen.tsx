import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Tag } from '@/components/ui/tag';
import { formatDateLong, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';

import { fetchMissionHistory, fetchMissions, MISSION_PERIODS, missionIcon, missionSchedule } from '../mission-service';

const TABS = [...MISSION_PERIODS, { value: 'history', label: 'Riwayat' }] as const;

export function MissionsScreen() {
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('daily');
  return (
    <Screen title="Misi Kebaikan" subtitle="Pilih yang sesuai keadaanmu. Tidak perlu foto atau bukti." back="/activities" width="reading">
      <ChipTabs label="Jenis misi" options={TABS} value={tab} onChange={setTab} />
      <Card>{tab === 'history' ? <History /> : <MissionList key={tab} period={tab} />}</Card>
    </Screen>
  );
}

function MissionList({ period }: { period: 'daily' | 'weekly' }) {
  const router = useRouter();
  const today = todayIso();
  const state = useAsync(useCallback(() => fetchMissions(today), [today]));
  return (
    <AsyncView state={state}>
      {(all) => {
        const missions = all.filter((mission) => mission.period === period);
        if (!missions.length) return <StateView icon="flag" title="Belum ada misi" message="Misi baru akan muncul di sini." />;
        return missions.map((mission) => (
          <ListRow
            key={mission.id}
            link
            icon={missionIcon(mission.category)}
            title={mission.title}
            description={missionSchedule(mission) || undefined}
            trailing={mission.done ? <Tag>Selesai</Tag> : undefined}
            onPress={() => router.navigate(`/activities/missions/${mission.id}`)}
          />
        ));
      }}
    </AsyncView>
  );
}

function History() {
  const router = useRouter();
  const state = useAsync(fetchMissionHistory);
  return (
    <AsyncView state={state}>
      {(rows) =>
        rows.length ? (
          rows.map(({ activity_id, period_start, mission }) => (
            <ListRow
              key={`${activity_id} ${period_start}`}
              link
              icon={mission ? missionIcon(mission.category) : 'archive'}
              title={mission?.title ?? 'Misi yang sudah diarsipkan'}
              description={`${mission?.period === 'weekly' ? 'Pekan ' : ''}${formatDateLong(period_start)}`}
              onPress={() => router.navigate(`/activities/missions/${activity_id}`)}
            />
          ))
        ) : (
          <StateView icon="clock" title="Belum ada riwayat" message="Misi yang kamu selesaikan akan tercatat di sini." />
        )
      }
    </AsyncView>
  );
}
