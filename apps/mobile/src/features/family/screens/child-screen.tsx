import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Notice } from '@/components/ui/notice';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { METRICS } from '@/features/achievements/achievement-service';
import { fetchMissions, missionPeriod } from '@/features/missions/mission-service';
import { ageOn, formatDateLong, startOfWeek, todayIso } from '@/lib/date';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';
import type { Activity, Child } from '@/types/database';

import { FamilyPage } from '../family-page';
import { deleteChild, fetchChildRecords, fetchChildSummary, isFeatureEnabled, setChildAccess, setChildMission } from '../family-service';
import { PasswordConfirm } from '../password-confirm';

export function ChildScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <FamilyPage title="Profil Anak" width="reading" parentOnly>
      {(family, reload) => {
        const child = family.children.find((item) => item.id === id);
        return child ? <ChildDetail child={child} reload={reload} /> : <StateView icon="search" title="Profil tidak ditemukan" message="Mungkin sudah dihapus." />;
      }}
    </FamilyPage>
  );
}

const SUMMARY = [...METRICS.filter(({ value }) => value !== 'reflections'), { value: 'badges', label: 'Badge' }] as const;

function ChildDetail({ child, reload }: { child: Child; reload: () => Promise<void> }) {
  const router = useRouter();
  const { email } = useAccount();
  const summary = useAsync(useCallback(() => fetchChildSummary(child.id), [child.id]));
  const grown = child.age_group === 'adult';
  const reloadSummary = summary.reload;
  return (
    <>
      <Card style={styles.card}>
        <Text variant="title">{child.name}</Text>
        {child.birth_date && (
          <Text variant="helper">
            {ageOn(child.birth_date)} tahun · lahir {formatDateLong(child.birth_date)}
          </Text>
        )}
        {!child.user_id && <Button title="Ubah profil" variant="secondary" onPress={() => router.navigate(`/family/child/${child.id}/edit`)} />}
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">30 hari terakhir</Text>
        <AsyncView state={summary}>
          {(data) => {
            const shown = SUMMARY.filter(({ value }) => data[value] !== undefined);
            if (!shown.length) return <Text>{grown ? 'Anakmu sudah dewasa, jadi ringkasannya tidak ditampilkan lagi.' : `${child.name} memilih tidak membagikan ringkasan saat ini.`}</Text>;
            return (
              <View style={styles.metrics}>
                {shown.map(({ value, label }) => (
                  <View key={value} style={styles.metric}>
                    <Text variant="title">{data[value]}</Text>
                    <Text variant="helper">{label}</Text>
                  </View>
                ))}
              </View>
            );
          }}
        </AsyncView>
        {child.user_id && <Text variant="helper">Hanya jumlah. Isi jurnal, target, dan nama kebiasaan tetap milik {child.name}.</Text>}
      </Card>
      {!child.user_id && <ManagedMissions child={child} onChange={reloadSummary} />}
      {child.age_group === 'teen' && !child.user_id && <InviteCard child={child} />}
      {child.user_id && !grown && (
        <Card style={styles.card}>
          <Text variant="subheading">Izin akun</Text>
          <Text>{child.access_active ? 'Akun aktif dengan persetujuanmu.' : 'Akun sedang dijeda. Catatannya tetap tersimpan.'}</Text>
          <ConfirmButton
            title={child.access_active ? 'Jeda akun' : 'Aktifkan lagi'}
            question={child.access_active ? 'Jeda akun anak?' : 'Aktifkan akun anak?'}
            message={child.access_active ? 'Anak tidak bisa memakai aplikasi sampai kamu mengaktifkannya lagi. Sebaiknya bicarakan dulu dengannya.' : 'Dengan ini kamu kembali menyetujui akun anak.'}
            confirmLabel={child.access_active ? 'Ya, jeda' : 'Ya, aktifkan'}
            onConfirm={async () => {
              const result = await setChildAccess(child.id, !child.access_active);
              if (!result) await reload();
              return result;
            }}
          />
        </Card>
      )}
      <PasswordConfirm
        heading="Hapus dari keluarga"
        explanation={
          child.user_id && !grown
            ? `Profil dan akun ${child.name} beserta seluruh catatannya akan dihapus permanen.`
            : grown
              ? `Hubungan keluarga dihapus. Akun ${child.name} tetap ada.`
              : `Profil dan catatan misi ${child.name} akan dihapus permanen.`
        }
        action="Hapus"
        question={`Hapus ${child.name}?`}
        onConfirm={async (password) => {
          const result = await deleteChild(child.id, email, password);
          if (!result) router.replace('/family');
          return result;
        }}
      />
    </>
  );
}

function InviteCard({ child }: { child: Child }) {
  const router = useRouter();
  const state = useAsync(useCallback(() => isFeatureEnabled('teen_accounts'), []));
  return (
    <Card style={styles.card}>
      <Text variant="subheading">Akun sendiri</Text>
      <AsyncView state={state}>
        {({ enabled }) =>
          enabled ? (
            <>
              <Text>
                {child.invited_until
                  ? `Kode sudah dibuat dan berlaku sampai ${formatDateLong(todayIso(new Date(child.invited_until)))}. Membuat kode baru akan membatalkan kode lama.`
                  : `${child.name} bisa punya akun sendiri dengan persetujuanmu. Catatan misinya ikut pindah.`}
              </Text>
              <Button title={child.invited_until ? 'Buat kode baru' : 'Buat kode akun'} onPress={() => router.navigate(`/family/child/${child.id}/invite`)} />
            </>
          ) : (
            <Text>Akun mandiri untuk usia 13–17 tahun belum dibuka. Untuk sekarang, profilnya kamu kelola di sini.</Text>
          )
        }
      </AsyncView>
    </Card>
  );
}

/** Misi untuk anak tanpa akun, dicatat orang tua. */
function ManagedMissions({ child, onChange }: { child: Child; onChange: () => Promise<void> }) {
  const today = todayIso();
  const [failure, setFailure] = useState<Failure | null>(null);
  const state = useAsync(
    useCallback(async () => {
      const [missions, records] = await Promise.all([fetchMissions(today), fetchChildRecords(child.id, [...new Set([today, startOfWeek(today)])])]);
      return missions.map((mission) => ({
        mission: mission as Activity,
        done: records.some((row) => row.activity_id === mission.id && row.period_start === missionPeriod(mission, today)),
      }));
    }, [child.id, today]),
  );
  const toggle = async (mission: Activity, done: boolean) => {
    const result = await setChildMission(child.id, mission, today, done);
    setFailure(result);
    if (!result) await Promise.all([state.reload(), onChange()]);
  };
  return (
    <Card style={styles.card}>
      <Text variant="subheading">Misi bersama {child.name}</Text>
      <Text variant="helper">Tandai yang sudah dilakukan. Rayakan usahanya, bukan jumlahnya.</Text>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <AsyncView state={state}>
        {(items) =>
          items.map(({ mission, done }) => (
            <Checkbox key={mission.id} label={mission.title} checked={done} onChange={(checked) => void toggle(mission, checked)}>
              {`${mission.title} (${mission.period === 'daily' ? 'hari ini' : 'pekan ini'})`}
            </Checkbox>
          ))
        }
      </AsyncView>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.xl },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.lg },
  metric: { width: '33.33%' },
});
