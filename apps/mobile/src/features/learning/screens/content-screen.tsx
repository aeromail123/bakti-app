import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';

import { ContentArticle } from '../content-article';
import { ContentList } from '../content-list';
import { openContent, updateProgress, type OpenedContent } from '../learning-service';

export function ContentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAsync(useCallback(() => openContent(id), [id]));
  return (
    <Screen title="Materi" back="/learn" width="reading">
      <AsyncView state={state}>{(opened) => <OpenedContentView key={opened.content.id} {...opened} />}</AsyncView>
    </Screen>
  );
}

function OpenedContentView({ content, progress, related }: OpenedContent) {
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(progress.bookmarked);
  const [completed, setCompleted] = useState(Boolean(progress.completed_at));
  const [failure, setFailure] = useState<Failure | null>(null);

  const save = async (change: Parameters<typeof updateProgress>[1], apply: () => void) => {
    const result = await updateProgress(content.id, change);
    setFailure(result);
    if (!result) apply();
  };

  return (
    <>
      <ContentArticle content={content} />
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <Button
        title={completed ? 'Sudah selesai dipelajari ✓' : 'Tandai selesai'}
        variant={completed ? 'secondary' : 'primary'}
        onPress={() => void save({ completed_at: completed ? null : new Date().toISOString() }, () => setCompleted(!completed))}
      />
      {content.question_count > 0 && (
        <Button title={`Kerjakan kuis (${content.question_count} soal)`} variant="secondary" onPress={() => router.navigate(`/learn/quiz/${content.id}`)} />
      )}
      <Button
        title={bookmarked ? 'Hapus dari tersimpan' : 'Simpan'}
        variant="secondary"
        onPress={() => void save({ bookmarked: !bookmarked }, () => setBookmarked(!bookmarked))}
      />
      {related.length > 0 && (
        <Card>
          <Text variant="subheading">Materi terkait</Text>
          <ContentList contents={related} />
        </Card>
      )}
    </>
  );
}
