import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AgeGroupField } from '@/components/ui/age-group-field';
import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { DateField } from '@/components/ui/date-field';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextArea } from '@/components/ui/text-area';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useForm } from '@/features/auth/hooks/use-form';
import type { Errors } from '@/features/auth/validations/auth';
import { createAnnouncement, deleteAnnouncement, fetchAnnouncements } from '@/features/notifications/notification-service';
import { formatDateLong, parseDateInput, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import type { AnnouncementFields } from '@/types/database';

type Values = { title: string; body: string; link: string; date: string; age_groups: AnnouncementFields['age_groups'] };
const EMPTY: Values = { title: '', body: '', link: '', date: '', age_groups: ['teen', 'adult'] };

export function AnnouncementsScreen() {
  const state = useAsync(fetchAnnouncements);
  const [created, setCreated] = useState(0);
  return (
    <Screen title="Pengumuman" subtitle="Tampil di notifikasi pengguna yang mengaktifkannya." back="/admin" width="reading">
      {created > 0 && <Notice tone="success">Pengumuman disimpan.</Notice>}
      <AnnouncementForm
        key={created}
        onCreated={async () => {
          await state.reload();
          setCreated(created + 1);
        }}
      />
      <AsyncView state={state}>
        {(items) =>
          items.length ? (
            items.map((item) => (
              <Card key={item.id} style={styles.card}>
                <Text variant="label">{item.title}</Text>
                {item.body !== '' && <Text>{item.body}</Text>}
                <Text variant="helper">
                  {new Date(item.publish_at) > new Date() ? 'Dijadwalkan' : 'Tampil sejak'} {formatDateLong(todayIso(new Date(item.publish_at)))}
                </Text>
                <ConfirmButton
                  danger
                  title="Hapus pengumuman"
                  question="Hapus pengumuman ini?"
                  message="Pengumuman langsung hilang dari notifikasi semua pengguna."
                  confirmLabel="Ya, hapus"
                  onConfirm={async () => {
                    const result = await deleteAnnouncement(item.id);
                    if (!result) await state.reload();
                    return result;
                  }}
                />
              </Card>
            ))
          ) : (
            <Card>
              <StateView icon="bell" title="Belum ada pengumuman" message="Gunakan seperlunya agar pengguna tidak terganggu." />
            </Card>
          )
        }
      </AsyncView>
    </Screen>
  );
}

function validate({ title, link, date, age_groups }: Values): Errors<Values> {
  const parsed = parseDateInput(date);
  return {
    ...(title.trim().length < 3 ? { title: 'Judul minimal 3 huruf.' } : {}),
    ...(link && !/^\/[a-z][^\s]*$/.test(link) ? { link: 'Isi alamat di dalam aplikasi, misalnya /learn' } : {}),
    ...(date && !parsed ? { date: 'Tanggal belum benar.' } : parsed && parsed < todayIso() ? { date: 'Tanggal sudah lewat.' } : {}),
    ...(age_groups.length ? {} : { age_groups: 'Pilih minimal satu kelompok usia.' }),
  };
}

function AnnouncementForm({ onCreated }: { onCreated: () => Promise<void> }) {
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<Values>(EMPTY, validate, async (v) => {
    const date = parseDateInput(v.date);
    // Terjadwal: mulai pukul 00.00 waktu perangkat pengelola. Hari ini atau kosong: sekarang juga.
    const publishAt = date && date > todayIso() ? new Date(`${date}T00:00:00`) : new Date();
    const result = await createAnnouncement({
      title: v.title.trim(),
      body: v.body.trim(),
      link: v.link || null,
      age_groups: v.age_groups,
      publish_at: publishAt.toISOString(),
    });
    if (!result) await onCreated();
    return result;
  });
  return (
    <Card style={styles.card}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField label="Judul pengumuman" icon="bell" value={values.title} onChangeText={(text) => set('title', text)} error={errors.title} maxLength={100} />
      <TextArea label="Isi (opsional)" value={values.body} onChangeText={(text) => set('body', text)} maxLength={500} rows={3} hint="Ramah dan jelas. Jangan menakuti atau membuat pengguna merasa bersalah." />
      <TextField label="Halaman tujuan (opsional)" icon="link" value={values.link} onChangeText={(text) => set('link', text.trim())} error={errors.link} hint="Contoh: /learn" autoCapitalize="none" maxLength={200} />
      <DateField label="Tanggal tampil (opsional)" value={values.date} onChangeText={(text) => set('date', text)} error={errors.date} />
      <AgeGroupField value={values.age_groups} onChange={(value) => set('age_groups', value)} error={errors.age_groups} />
      <Button title="Kirim pengumuman" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, padding: spacing.xl } });
