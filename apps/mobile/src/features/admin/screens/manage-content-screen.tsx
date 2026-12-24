import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { TextArea } from '@/components/ui/text-area';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { ContentArticle } from '@/features/learning/content-article';
import { labelOf } from '@/features/learning/learning-service';
import { formatDateLong } from '@/lib/date';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';
import type { ContentAction, ContentReview, LearningContent } from '@/types/database';

import { ACTIONS, changeStatus, fetchForStaff, STATUSES } from '../admin-service';
import { ContentForm } from '../content-form';

export function NewContentScreen() {
  const router = useRouter();
  return (
    <Screen title="Materi Baru" back="/admin" width="reading">
      <ContentForm id={null} onSaved={(id) => router.replace(`/admin/content/${id}`)} />
    </Screen>
  );
}

export function ManageContentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAsync(useCallback(() => fetchForStaff(id), [id]));
  return (
    <Screen title="Kelola Materi" back="/admin" width="reading">
      <AsyncView state={state}>
        {({ content, reviews }) => <ManageContent key={`${content.id} ${content.updated_at}`} content={content} reviews={reviews} reload={state.reload} />}
      </AsyncView>
    </Screen>
  );
}

type Props = { content: LearningContent; reviews: ContentReview[]; reload: () => Promise<void> };

function ManageContent({ content, reviews, reload }: Props) {
  const router = useRouter();
  const { summary, userId } = useAccount();
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState('');
  const [running, setRunning] = useState<ContentAction | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);

  const can = (permission: string) => summary.permissions.includes(permission);
  const ownReview = content.status === 'pending_review' && content.author_id === userId;
  const actions = ACTIONS.filter(
    ({ action, permission, from }) => from.includes(content.status) && can(permission) && !(ownReview && (action === 'approve' || action === 'reject')),
  );
  const reviewing = actions.some(({ action }) => action === 'reject');

  const run = async (action: ContentAction) => {
    setRunning(action);
    const result = await changeStatus(content.id, action, note.trim() || null);
    setRunning(null);
    setFailure(result);
    if (!result) await reload();
  };

  if (editing) return <ContentForm id={content.id} initial={content} onSaved={() => void reload()} />;
  return (
    <>
      <View style={styles.status}>
        <Tag>{labelOf(STATUSES, content.status)}</Tag>
        <Text variant="helper">Versi {content.version}</Text>
      </View>
      <ContentArticle content={content} />
      {content.status === 'draft' && can('content.write') && <Button title="Ubah draf" variant="secondary" onPress={() => setEditing(true)} />}
      <Button
        title={content.question_count ? `Lihat soal kuis (${content.question_count})` : 'Soal kuis'}
        variant="secondary"
        onPress={() => router.navigate(`/admin/content/${content.id}/quiz`)}
      />
      {ownReview && can('content.review') && <Notice tone="success">Ini tulisanmu, jadi perlu ditinjau orang lain.</Notice>}
      {reviewing && (
        <Card>
          <TextArea label="Catatan untuk penulis" value={note} onChangeText={setNote} maxLength={2000} hint="Wajib diisi bila materi dikembalikan." />
        </Card>
      )}
      {failure && <Notice tone="error">{failure.message}</Notice>}
      {actions.map(({ action, label }) => (
        <Button
          key={action}
          title={label}
          variant={action === 'submit' || action === 'approve' || action === 'publish' ? 'primary' : 'secondary'}
          loading={running === action}
          disabled={running !== null && running !== action}
          onPress={() => void run(action)}
        />
      ))}
      {reviews.length > 0 && (
        <Card style={styles.reviews}>
          <Text variant="subheading">Riwayat tinjauan</Text>
          {reviews.map((review) => (
            <View key={review.id}>
              <Text variant="label">
                Versi {review.content_version}: {review.decision === 'approved' ? 'disetujui' : 'dikembalikan'}
              </Text>
              <Text variant="helper">{formatDateLong(review.created_at.slice(0, 10))}</Text>
              {review.note !== '' && <Text>{review.note}</Text>}
            </View>
          ))}
        </Card>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  reviews: { gap: spacing.md },
});
