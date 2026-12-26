import { useState } from 'react';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { MonthHeader } from '@/components/ui/month-header';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { dayName, formatDateLong, startOfMonth, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';

import { formatHijri, toHijri } from './hijri';
import { fetchHijriMonths } from './hijri-service';
import { IslamicDays, MonthGrid } from './month-grid';

export function HijriScreen() {
  const today = todayIso();
  const [month, setMonth] = useState(startOfMonth(today));
  const state = useAsync(fetchHijriMonths);
  return (
    <Screen title="Kalender Hijriah" back="/tools" width="reading">
      <AsyncView state={state}>
        {(months) => {
          const hijri = toHijri(today, months);
          return (
            <>
              <Card style={{ gap: spacing.xs, padding: spacing.xl }}>
                <Text variant="title">{hijri ? formatHijri(hijri) : 'Belum tersedia'}</Text>
                <Text variant="helper">
                  {dayName(today)}, {formatDateLong(today)}
                </Text>
              </Card>
              <Card>
                <MonthHeader month={month} onChange={setMonth} />
                <MonthGrid month={month} hijri={months} />
              </Card>
              <IslamicDays month={month} hijri={months} />
            </>
          );
        }}
      </AsyncView>
    </Screen>
  );
}
