import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { formatDateLong, todayIso } from '@/lib/date';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';
import type { Family } from '@/types/database';

import { FamilyPage } from '../family-page';
import { fetchConsents, leaveFamily, memberName, setMySharing } from '../family-service';
import { InviteForm } from '../invite-form';
import { PasswordConfirm } from '../password-confirm';

export function FamilySettingsScreen() {
  return (
    <FamilyPage title="Privasi dan Izin" width="form">
      {(family, reload) => (family.is_parent ? <ParentSettings family={family} /> : <TeenSharing family={family} reload={reload} />)}
    </FamilyPage>
  );
}

function TeenSharing({ family, reload }: { family: Family; reload: () => Promise<void> }) {
  const [failure, setFailure] = useState<Failure | null>(null);
  const me = family.children.find((child) => child.id === family.my_child_id);
  const learning = me?.share_learning ?? false;
  const activity = me?.share_activity ?? false;
  const save = async (nextLearning: boolean, nextActivity: boolean) => {
    const result = await setMySharing(nextLearning, nextActivity);
    if (!result) await reload();
    setFailure(result);
  };
  return (
    <Card style={styles.card}>
      <Text variant="subheading">Yang dilihat orang tuamu</Text>
      <Text>Hanya jumlah dalam 30 hari terakhir. Isi jurnal, target, momen, dan nama kebiasaanmu tidak pernah ditampilkan.</Text>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <Checkbox label="Bagikan jumlah belajar" checked={learning} onChange={(checked) => void save(checked, activity)}>
        Jumlah materi dan kuis
      </Checkbox>
      <Checkbox label="Bagikan jumlah aktivitas" checked={activity} onChange={(checked) => void save(learning, checked)}>
        Jumlah misi, kebiasaan, dan badge
      </Checkbox>
    </Card>
  );
}

function ParentSettings({ family }: { family: Family }) {
  const router = useRouter();
  const { email, reload } = useAccount();
  const consents = useAsync(fetchConsents);
  const alone = family.parents.length === 1;
  return (
    <>
      <InviteForm
        childId={null}
        heading="Undang orang tua kedua"
        explanation="Ia akan melihat profil anak, ringkasan, dan kalender keluarga, serta bisa mengatur izin akun anak. Pastikan kamu mempercayainya."
        nextStep="Kirim kode ini kepadanya. Ia masuk ke akunnya sendiri, membuka Profil lalu Mode Orang Tua, dan memilih Punya kode undangan."
      />
      <Card style={styles.card}>
        <Text variant="subheading">Riwayat izin</Text>
        <AsyncView state={consents}>
          {(records) =>
            records.length ? (
              records.map((record) => (
                <View key={record.id}>
                  <Text variant="label">
                    {record.consent_type === 'child_profile' ? 'Profil anak' : 'Akun anak'} {record.granted ? 'disetujui' : 'dijeda'}
                  </Text>
                  <Text variant="helper">
                    {family.children.find((child) => child.id === record.child_id)?.name ?? 'Profil yang sudah dihapus'} · oleh {memberName(family, record.given_by)} ·{' '}
                    {formatDateLong(todayIso(new Date(record.created_at)))}
                  </Text>
                </View>
              ))
            ) : (
              <Text variant="helper">Belum ada izin yang tercatat.</Text>
            )
          }
        </AsyncView>
      </Card>
      <PasswordConfirm
        heading="Keluar dari keluarga"
        explanation={alone ? 'Kamu satu-satunya orang tua. Keluarga, profil anak, kegiatan, dan apresiasi akan dihapus permanen.' : 'Keluarga tetap ada bersama orang tua lainnya.'}
        action="Keluar dari keluarga"
        question="Keluar dari keluarga ini?"
        onConfirm={async (password) => {
          const result = await leaveFamily(email, password);
          if (!result) {
            await reload();
            router.replace('/family');
          }
          return result;
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, padding: spacing.xl } });
