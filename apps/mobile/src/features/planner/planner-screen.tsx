import Feather from '@expo/vector-icons/Feather';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { TextLink } from '@/components/ui/text-link';
import { colors, spacing } from '@/constants/theme';
import { useForm } from '@/features/auth/hooks/use-form';
import { locationStore } from '@/features/location/location-store';
import { usePrayerSettings } from '@/features/prayer/prayer-settings-store';
import { formatTime, prayerTimesOn } from '@/features/prayer/prayer-times';
import { addDays, dayName, formatDateLong, todayIso } from '@/lib/date';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';
import type { PlannerItem, PlannerSlot } from '@/types/database';

import { addPlan, deletePlan, fetchPlan, updatePlan } from './planner-service';

const SLOTS: readonly { value: PlannerSlot; label: string }[] = [
  { value: 'anytime', label: 'Kapan saja' },
  { value: 'fajr', label: 'Setelah Subuh' },
  { value: 'dhuhr', label: 'Setelah Dzuhur' },
  { value: 'asr', label: 'Setelah Ashar' },
  { value: 'maghrib', label: 'Setelah Maghrib' },
  { value: 'isha', label: 'Setelah Isya' },
];

export function PlannerScreen() {
  const today = todayIso();
  const [date, setDate] = useState(today);
  return (
    <Screen title="Planner Harian" subtitle="Susun harimu di sela waktu shalat. Hanya kamu yang bisa melihatnya." back="/growth" width="reading">
      <DateHeader date={date} today={today} onChange={setDate} />
      {/* key: berpindah tanggal memulai daftar dan formulir dari awal. */}
      <DayPlan key={date} date={date} />
    </Screen>
  );
}

function DateHeader({ date, today, onChange }: { date: string; today: string; onChange: (date: string) => void }) {
  const arrow = (icon: 'chevron-left' | 'chevron-right', label: string, days: number) => (
    <Pressable role="button" aria-label={label} onPress={() => onChange(addDays(date, days))} style={styles.arrow}>
      <Feather name={icon} size={22} color={colors.primaryDark} />
    </Pressable>
  );
  const name = date === today ? 'Hari ini' : date === addDays(today, 1) ? 'Besok' : dayName(date);
  return (
    <View style={styles.header}>
      {arrow('chevron-left', 'Hari sebelumnya', -1)}
      <View style={styles.date}>
        <Text variant="subheading">{name}</Text>
        <Text variant="helper">{formatDateLong(date)}</Text>
      </View>
      {arrow('chevron-right', 'Hari berikutnya', 1)}
    </View>
  );
}

function usePrayerLabels(date: string) {
  const { ready, value: location } = locationStore.use();
  const settings = usePrayerSettings();
  const times = location ? prayerTimesOn(date, location, settings) : [];
  const timeOf = (slot: PlannerSlot) => {
    const time = times.find((item) => item.key === slot)?.time;
    return time ? formatTime(time, location?.timeZone) : null;
  };
  return { timeOf, needsLocation: ready && !location };
}

function DayPlan({ date }: { date: string }) {
  const state = useAsync(useCallback(() => fetchPlan(date), [date]));
  const { timeOf, needsLocation } = usePrayerLabels(date);
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [managed, setManaged] = useState<string | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [added, setAdded] = useState(0);

  const isDone = (item: PlannerItem) => pending[item.id] ?? item.done;
  const toggle = async (item: PlannerItem) => {
    const done = !isDone(item);
    setPending((current) => ({ ...current, [item.id]: done }));
    const result = await updatePlan(item.id, { done });
    setFailure(result);
    if (result) setPending((current) => ({ ...current, [item.id]: !done }));
  };
  const move = async (item: PlannerItem) => {
    const result = await updatePlan(item.id, { plan_date: addDays(date, 1) });
    setFailure(result);
    if (!result) await state.reload();
  };

  return (
    <>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <Card style={styles.card}>
        <AsyncView state={state}>
          {(items) =>
            items.length ? (
              <>
                <Text variant="helper">
                  {items.filter(isDone).length} dari {items.length} selesai
                </Text>
                {SLOTS.map(({ value, label }) => {
                  const group = items.filter((item) => item.slot === value);
                  if (!group.length) return null;
                  const time = timeOf(value);
                  return (
                    <View key={value}>
                      <Text variant="label" style={styles.slot}>
                        {time ? `${label} · ${time}` : label}
                      </Text>
                      {group.map((item) => (
                        <View key={item.id}>
                          <View style={styles.item}>
                            <View style={styles.name}>
                              <Checkbox label={item.title} checked={isDone(item)} onChange={() => void toggle(item)}>
                                {item.title}
                              </Checkbox>
                            </View>
                            <Pressable
                              role="button"
                              aria-label={`Atur ${item.title}`}
                              aria-expanded={managed === item.id}
                              onPress={() => setManaged(managed === item.id ? null : item.id)}
                              style={styles.arrow}>
                              <Feather name="more-vertical" size={20} color={colors.textSecondary} />
                            </Pressable>
                          </View>
                          {managed === item.id && (
                            <View style={styles.actions}>
                              <Button title="Pindah ke hari berikutnya" variant="secondary" onPress={() => void move(item)} />
                              <ConfirmButton
                                danger
                                title="Hapus"
                                question="Hapus rencana ini?"
                                message={`"${item.title}" tidak bisa dikembalikan.`}
                                confirmLabel="Ya, hapus"
                                onConfirm={async () => {
                                  const result = await deletePlan(item.id);
                                  if (!result) await state.reload();
                                  return result;
                                }}
                              />
                            </View>
                          )}
                        </View>
                      ))}
                    </View>
                  );
                })}
              </>
            ) : (
              <StateView icon="sun" title="Belum ada rencana" message="Tulis satu atau dua hal saja. Hari yang longgar juga baik." />
            )
          }
        </AsyncView>
      </Card>
      {needsLocation && <TextLink href="/tools/location">Atur lokasi untuk menampilkan jam shalat di planner</TextLink>}
      <AddForm
        key={added}
        date={date}
        onAdded={async () => {
          await state.reload();
          setAdded(added + 1);
        }}
      />
    </>
  );
}

function AddForm({ date, onAdded }: { date: string; onAdded: () => Promise<void> }) {
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<{ title: string; slot: PlannerSlot }>(
    { title: '', slot: 'anytime' },
    ({ title }) => (title.trim().length < 2 ? { title: 'Tulis rencanamu, minimal 2 huruf.' } : {}),
    async ({ title, slot }) => {
      const result = await addPlan({ title: title.trim(), slot, plan_date: date });
      if (!result) await onAdded();
      return result;
    },
  );
  return (
    <Card style={styles.card}>
      <Text variant="subheading">Tambah rencana</Text>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField
        label="Rencana"
        icon="edit-2"
        value={values.title}
        onChangeText={(text) => set('title', text)}
        error={errors.title}
        hint="Contoh: Menelepon ibu"
        maxLength={100}
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
      />
      <Text variant="label">Waktu</Text>
      <ChipTabs wrap label="Waktu rencana" options={SLOTS} value={values.slot} onChange={(slot) => set('slot', slot)} />
      <Button title="Tambah" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  date: { alignItems: 'center' },
  card: { gap: spacing.md, padding: spacing.xl },
  slot: { color: colors.primaryDark },
  item: { flexDirection: 'row', alignItems: 'center' },
  name: { flex: 1, minWidth: 0 },
  actions: { gap: spacing.sm, paddingBottom: spacing.md },
});
