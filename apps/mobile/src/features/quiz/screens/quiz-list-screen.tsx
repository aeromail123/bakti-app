import { useRouter } from 'expo-router';
import { useState } from 'react';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { ContentList } from '@/features/learning/content-list';
import { formatDateLong, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';

import { fetchAttempts, fetchQuizzes } from '../quiz-service';

const TABS = [
  { value: 'available', label: 'Kuis' },
  { value: 'history', label: 'Riwayat' },
] as const;

export function QuizListScreen() {
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('available');
  return (
    <Screen title="Kuis" subtitle="Untuk mengukur pemahaman sendiri. Boleh diulang kapan saja." back="/learn" width="reading">
      <ChipTabs label="Daftar kuis" options={TABS} value={tab} onChange={setTab} />
      <Card>{tab === 'available' ? <Available /> : <History />}</Card>
    </Screen>
  );
}

function Available() {
  const state = useAsync(fetchQuizzes);
  return (
    <AsyncView state={state}>
      {(items) =>
        items.length ? (
          <ContentList contents={items} path="/learn/quiz" />
        ) : (
          <StateView icon="help-circle" title="Belum ada kuis" message="Kuis akan muncul bersama materi yang sudah ditinjau." />
        )
      }
    </AsyncView>
  );
}

function History() {
  const router = useRouter();
  const state = useAsync(fetchAttempts);
  return (
    <AsyncView state={state}>
      {(attempts) =>
        attempts.length ? (
          attempts.map((attempt) => (
            <ListRow
              key={attempt.id}
              link
              icon="check-circle"
              title={attempt.title ?? 'Materi yang sudah diarsipkan'}
              description={`${attempt.score} dari ${attempt.total} benar · ${formatDateLong(todayIso(new Date(attempt.created_at)))}`}
              onPress={() => router.navigate(`/learn/quiz/${attempt.content_id}`)}
            />
          ))
        ) : (
          <StateView icon="clock" title="Belum ada riwayat" message="Hasil kuis yang kamu kerjakan akan tersimpan di sini." />
        )
      }
    </AsyncView>
  );
}
