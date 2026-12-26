import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { hijriMonthName } from '@/features/hijri/hijri';
import { addHijriMonth, fetchHijriMonths, moveHijriMonth } from '@/features/hijri/hijri-service';
import { addDays, dayName, formatDateLong, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import type { HijriMonth } from '@/types/database';

const title = ({ hijri_month, hijri_year }: HijriMonth) => `${hijriMonthName(hijri_month)} ${hijri_year} H`;
const longDate = (date: string) => `${dayName(date)}, ${formatDateLong(date)}`;

/** Menyesuaikan awal bulan setelah sidang isbat, dan menambah bulan berikutnya. */
export function HijriSettings() {
  const state = useAsync(fetchHijriMonths);
  return (
    <Card style={styles.card}>
      <Text variant="subheading">Kalender Hijriah</Text>
      <Text variant="helper">Ubah hanya setelah ada keputusan resmi Kemenag. Setiap perubahan tercatat di audit log.</Text>
      <AsyncView state={state}>{(months) => <Editor months={months} reload={state.reload} />}</AsyncView>
    </Card>
  );
}

function Editor({ months, reload }: { months: HijriMonth[]; reload: () => Promise<void> }) {
  const today = todayIso();
  // Bulan yang sedang berjalan dan sesudahnya; yang sudah lewat tidak perlu diubah.
  const current = Math.max(0, months.findLastIndex((month) => month.starts_on <= today));
  const editable = months.slice(current);
  const [selected, setSelected] = useState('');
  const month = editable.find((item) => title(item) === selected) ?? editable[0];
  const last = months.at(-1);
  if (!month || !last) return <Text>Belum ada data.</Text>;

  const run = (save: Promise<Awaited<ReturnType<typeof addHijriMonth>>>) =>
    save.then(async (result) => {
      if (!result) await reload();
      return result;
    });
  const next = { hijri_year: last.hijri_year + (last.hijri_month === 12 ? 1 : 0), hijri_month: (last.hijri_month % 12) + 1 };

  return (
    <View style={styles.editor}>
      <ChipTabs label="Bulan Hijriah" options={editable.map((item) => ({ value: title(item), label: title(item) }))} value={title(month)} onChange={setSelected} />
      <Text>
        1 {title(month)}: {longDate(month.starts_on)}
      </Text>
      {([-1, 1] as const).map((days) => {
        const date = addDays(month.starts_on, days);
        const action = days < 0 ? 'Majukan sehari' : 'Mundurkan sehari';
        return (
          <ConfirmButton
            key={days}
            title={action}
            question={`${action}?`}
            message={`1 ${title(month)} menjadi ${longDate(date)} untuk semua pengguna.`}
            confirmLabel="Ya, ubah"
            onConfirm={() => run(moveHijriMonth(month, date))}
          />
        );
      })}
      <Text variant="label">Bulan berikutnya: {title({ ...next, starts_on: '' })}</Text>
      {[29, 30].map((length) => {
        const date = addDays(last.starts_on, length);
        return (
          <ConfirmButton
            key={length}
            title={`Tambah, mulai ${formatDateLong(date)}`}
            question="Tambah bulan ini?"
            message={`1 ${title({ ...next, starts_on: date })} jatuh pada ${longDate(date)}. Pastikan sesuai kalender Kemenag.`}
            confirmLabel="Ya, tambah"
            onConfirm={() => run(addHijriMonth({ ...next, starts_on: date }))}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, padding: spacing.xl }, editor: { gap: spacing.md } });
