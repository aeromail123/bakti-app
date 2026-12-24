import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { DateField } from '@/components/ui/date-field';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { TextArea } from '@/components/ui/text-area';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { useForm } from '@/features/auth/hooks/use-form';
import { labelOf } from '@/features/learning/learning-service';
import { dayName, displayDate, formatDateLong, parseDateInput, todayIso } from '@/lib/date';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';
import type { EventFields, Family, FamilyEvent } from '@/types/database';

import { FamilyPage } from '../family-page';
import { deleteEvent, EVENT_KINDS, fetchEvent, memberName, saveEvent, setJoined } from '../family-service';

export function NewEventScreen() {
  return (
    <FamilyPage title="Kegiatan Baru" back="/family/calendar" width="form">
      {(family) => <EventForm familyId={family.id} id={null} initial={{ title: '', note: '', kind: 'activity', event_date: todayIso() }} />}
    </FamilyPage>
  );
}

export function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <FamilyPage title="Kegiatan" back="/family/calendar" width="form">
      {(family) => <EventDetail id={id} family={family} />}
    </FamilyPage>
  );
}

function EventDetail({ id, family }: { id: string; family: Family }) {
  const router = useRouter();
  const { userId } = useAccount();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const state = useAsync(useCallback(() => fetchEvent(id), [id]));

  const join = async (joined: boolean) => {
    setSaving(true);
    const result = await setJoined(id, userId, joined);
    if (!result) await state.reload();
    setFailure(result);
    setSaving(false);
  };

  const detail = (event: FamilyEvent, participants: string[]) => {
    const joined = participants.includes(userId);
    return (
      <>
        <Card style={styles.card}>
          <Text variant="helper">{labelOf(EVENT_KINDS, event.kind)}</Text>
          <Text variant="title">{event.title}</Text>
          <Text>
            {dayName(event.event_date)}, {formatDateLong(event.event_date)}
          </Text>
          {event.note !== '' && <Text>{event.note}</Text>}
          <Text variant="helper">Dibuat oleh {memberName(family, event.created_by)}</Text>
          <View>
            <Text variant="label">Yang ikut</Text>
            <Text>{participants.length ? participants.map((member) => memberName(family, member)).join(', ') : 'Belum ada.'}</Text>
          </View>
          {failure && <Notice tone="error">{failure.message}</Notice>}
          <Button title={joined ? 'Batal ikut' : 'Aku ikut'} variant={joined ? 'secondary' : 'primary'} loading={saving} onPress={() => void join(!joined)} />
        </Card>
        {(family.is_parent || event.created_by === userId) && (
          <>
            <Button title="Ubah" variant="secondary" onPress={() => setEditing(true)} />
            <ConfirmButton
              danger
              title="Hapus kegiatan"
              question="Hapus kegiatan ini?"
              message="Kegiatan akan hilang dari kalender semua anggota keluarga."
              confirmLabel="Ya, hapus"
              onConfirm={async () => {
                const result = await deleteEvent(id);
                if (!result) router.replace('/family/calendar');
                return result;
              }}
            />
          </>
        )}
      </>
    );
  };

  return (
    <AsyncView state={state}>
      {({ event, participants }) => (editing ? <EventForm familyId={family.id} id={id} initial={event} /> : detail(event, participants))}
    </AsyncView>
  );
}

function EventForm({ familyId, id, initial }: { familyId: string; id: string | null; initial: EventFields }) {
  const router = useRouter();
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<EventFields>(
    { title: initial.title, note: initial.note, kind: initial.kind, event_date: displayDate(initial.event_date) },
    ({ title, event_date }) => ({
      ...(title.trim().length < 3 ? { title: 'Judul minimal 3 huruf.' } : {}),
      ...(parseDateInput(event_date) ? {} : { event_date: 'Tanggal belum benar.' }),
    }),
    async (v) => {
      const result = await saveEvent(id, familyId, { ...v, title: v.title.trim(), note: v.note.trim(), event_date: parseDateInput(v.event_date) ?? initial.event_date });
      if (!result) router.replace('/family/calendar');
      return result;
    },
  );
  return (
    <Card style={styles.card}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField label="Judul kegiatan" icon="sun" value={values.title} onChangeText={(text) => set('title', text)} error={errors.title} maxLength={100} />
      <ChipTabs label="Jenis kegiatan" options={EVENT_KINDS} value={values.kind} onChange={(kind) => set('kind', kind)} />
      <DateField label="Tanggal" value={values.event_date} onChangeText={(text) => set('event_date', text)} error={errors.event_date} />
      <TextArea label="Catatan (opsional)" value={values.note} onChangeText={(text) => set('note', text)} maxLength={1000} rows={3} />
      <Button title="Simpan" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.lg, padding: spacing.xl } });
