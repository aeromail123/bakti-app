import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { MonthHeader } from '@/components/ui/month-header';
import { StateView } from '@/components/ui/state-view';
import { IslamicDays, MonthGrid } from '@/features/hijri/month-grid';
import { fetchHijriMonths } from '@/features/hijri/hijri-service';
import { addMonths, dayName, formatDateLong, startOfMonth, todayIso } from '@/lib/date';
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
  const hijri = useAsync(fetchHijriMonths);
  const events = (state.data ?? []).filter(({ event_date }) => event_date >= month && event_date < until);
  return (
    <>
      <Button title="Tambah kegiatan" onPress={() => router.navigate('/family/event/new')} />
      <Card>
        <MonthHeader month={month} onChange={setMonth} />
        <MonthGrid month={month} hijri={hijri.data ?? []} marked={events.map((event) => event.event_date)} />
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
      {hijri.data && <IslamicDays month={month} hijri={hijri.data} />}
    </>
  );
}
