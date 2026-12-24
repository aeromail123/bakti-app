import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { MonthHeader } from '@/components/ui/month-header';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { colors } from '@/constants/theme';
import { addMonths, dateRange, dayName, formatDateLong, startOfMonth, startOfWeek, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';

import { FamilyPage } from '../family-page';
import { eventIcon, fetchEvents } from '../family-service';

export function CalendarScreen() {
  return (
    <FamilyPage title="Kalender Keluarga" subtitle="Terlihat oleh semua anggota keluarga.">
      {() => <MonthView />}
    </FamilyPage>
  );
}

function MonthView() {
  const router = useRouter();
  const today = todayIso();
  const [month, setMonth] = useState(startOfMonth(today));
  const until = addMonths(month, 1);
  const state = useAsync(useCallback(() => fetchEvents(month, until, 200), [month, until]));
  const events = (state.data ?? []).filter(({ event_date }) => event_date >= month && event_date < until);
  return (
    <>
      <Button title="Tambah kegiatan" onPress={() => router.navigate('/family/event/new')} />
      <Card>
        <MonthHeader month={month} onChange={setMonth} />
        <View style={styles.calendar}>
          {dateRange(startOfWeek(month), month).map((date) => (
            <View key={date} style={styles.cell} />
          ))}
          {dateRange(month, until).map((date) => (
            <View key={date} style={styles.cell}>
              <Text variant="helper" style={date === today && styles.today}>
                {Number(date.slice(8))}
              </Text>
              <View style={styles.dot}>{events.some((event) => event.event_date === date) && <Feather name="star" size={10} color={colors.primary} />}</View>
            </View>
          ))}
        </View>
      </Card>
      <Card>
        <AsyncView state={state}>
          {() =>
            events.length ? (
              events.map((event) => (
                <ListRow
                  key={event.id}
                  link
                  icon={eventIcon(event.kind)}
                  title={event.title}
                  description={`${dayName(event.event_date)}, ${formatDateLong(event.event_date)}`}
                  onPress={() => router.navigate(`/family/event/${event.id}`)}
                />
              ))
            ) : (
              <StateView icon="calendar" title="Belum ada kegiatan bulan ini" message="Mulai dari yang sederhana, misalnya makan bersama." />
            )
          }
        </AsyncView>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  calendar: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, minHeight: 40, alignItems: 'center' },
  dot: { height: 12 },
  today: { color: colors.primaryDark, fontWeight: '700', textDecorationLine: 'underline' },
});
