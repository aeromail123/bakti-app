import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ListRow } from '@/components/ui/list-row';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { useForm } from '@/features/auth/hooks/use-form';
import { labelOf } from '@/features/learning/learning-service';
import { ageOn, formatDateLong, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import type { Child, Family, Relation } from '@/types/database';

import { eventIcon, fetchEvents, fetchFamily, joinFamily, RELATIONS, startFamily } from '../family-service';

export function FamilyScreen() {
  const { summary, reload: reloadAccount } = useAccount();
  const state = useAsync(fetchFamily);
  const started = async () => {
    await Promise.all([state.reload(), reloadAccount()]);
  };
  return (
    <Screen title="Keluarga" subtitle="Ruang untuk saling mendampingi dan menghargai." back={summary.age_group === 'teen' ? undefined : '/profile'} width="reading">
      <AsyncView state={state}>{({ family }) => (family ? <FamilyHome family={family} /> : <StartFamily onDone={started} />)}</AsyncView>
    </Screen>
  );
}

function StartFamily({ onDone }: { onDone: () => Promise<void> }) {
  const [mode, setMode] = useState<'start' | 'join'>('start');
  const starting = mode === 'start';
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<{ text: string; relation: Relation }>(
    { text: '', relation: 'mother' },
    ({ text }) => (text.trim().length < 2 ? { text: 'Kolom ini wajib diisi.' } : {}),
    async ({ text, relation }) => {
      const result = await (starting ? startFamily(text.trim(), relation) : joinFamily(text, relation));
      if (!result) await onDone();
      return result;
    },
  );
  return (
    <Card style={styles.form}>
      <Text variant="subheading">Mode Orang Tua</Text>
      <Text>
        Tambahkan profil anak, catat misi bersama, susun kegiatan keluarga, dan kirim apresiasi. Mode ini tidak membuka jurnal atau catatan pribadi anak.
      </Text>
      <ChipTabs
        label="Cara memulai"
        options={[
          { value: 'start', label: 'Keluarga baru' },
          { value: 'join', label: 'Punya kode undangan' },
        ]}
        value={mode}
        onChange={(next) => {
          setMode(next);
          set('text', '');
        }}
      />
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField
        key={mode}
        label={starting ? 'Nama keluarga' : 'Kode undangan'}
        icon={starting ? 'home' : 'key'}
        value={values.text}
        onChangeText={(text) => set('text', text)}
        error={errors.text}
        hint={starting ? 'Contoh: Keluarga Pak Ahmad' : 'Kode dari pasanganmu, dibuat untuk alamat emailmu.'}
        autoCapitalize={starting ? 'words' : 'characters'}
        maxLength={60}
      />
      <View style={styles.group}>
        <Text variant="label">Kamu sebagai</Text>
        <ChipTabs label="Hubungan" options={RELATIONS} value={values.relation} onChange={(relation) => set('relation', relation)} />
      </View>
      <Button title={starting ? 'Aktifkan Mode Orang Tua' : 'Gabung keluarga'} loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const describeChild = (child: Child) =>
  [
    child.birth_date && `${ageOn(child.birth_date)} tahun`,
    child.user_id ? (child.access_active === false ? 'akun dijeda' : 'punya akun sendiri') : child.invited_until ? 'menunggu akun dibuat' : 'dikelola orang tua',
  ]
    .filter(Boolean)
    .join(' · ');

function FamilyHome({ family }: { family: Family }) {
  const router = useRouter();
  return (
    <>
      <Card>
        <Text variant="subheading" style={styles.heading}>
          {family.name}
        </Text>
        <Text variant="helper" style={styles.heading}>
          {family.parents.map(({ name, relation }) => `${name} (${labelOf(RELATIONS, relation)})`).join(', ')}
        </Text>
        {family.children.map((child) =>
          family.is_parent ? (
            <ListRow key={child.id} link icon="user" title={child.name} description={describeChild(child)} onPress={() => router.navigate(`/family/child/${child.id}`)} />
          ) : (
            <Text key={child.id} style={styles.heading}>
              {child.name}
              {child.id === family.my_child_id ? ' (kamu)' : ''}
            </Text>
          ),
        )}
        {family.is_parent && <Button title="Tambah anak" variant={family.children.length ? 'secondary' : 'primary'} onPress={() => router.navigate('/family/child/new')} />}
      </Card>
      <Upcoming />
      <Card>
        <ListRow link icon="calendar" title="Kalender keluarga" description="Kegiatan, tantangan bersama, dan acara" onPress={() => router.navigate('/family/calendar')} />
        <ListRow link icon="message-circle" title="Apresiasi" description="Ucapkan terima kasih dan hal baik" onPress={() => router.navigate('/family/appreciation')} />
        {family.is_parent && <ListRow link icon="book-open" title="Ruang parenting" description="Materi untuk orang tua" onPress={() => router.navigate('/family/parenting')} />}
        <ListRow
          link
          icon="shield"
          title="Privasi dan izin"
          description={family.is_parent ? 'Riwayat izin, orang tua kedua' : 'Atur yang dilihat orang tuamu'}
          onPress={() => router.navigate('/family/settings')}
        />
      </Card>
    </>
  );
}

function Upcoming() {
  const router = useRouter();
  const today = todayIso();
  const state = useAsync(useCallback(() => fetchEvents(today, null, 3), [today]));
  return (
    <Card>
      <Text variant="subheading" style={styles.heading}>
        Segera
      </Text>
      <AsyncView state={state}>
        {(events) =>
          events.length ? (
            events.map((event) => (
              <ListRow key={event.id} link icon={eventIcon(event.kind)} title={event.title} description={formatDateLong(event.event_date)} onPress={() => router.navigate(`/family/event/${event.id}`)} />
            ))
          ) : (
            <Text variant="helper" style={styles.heading}>
              Belum ada kegiatan yang direncanakan.
            </Text>
          )
        }
      </AsyncView>
    </Card>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg, padding: spacing.xl },
  group: { gap: spacing.sm },
  heading: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
});
