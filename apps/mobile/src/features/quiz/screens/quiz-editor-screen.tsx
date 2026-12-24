import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { TextArea } from '@/components/ui/text-area';
import { spacing } from '@/constants/theme';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';

import { fetchQuizDraft, saveQuiz, type QuestionDraft } from '../quiz-service';

const MAX_QUESTIONS = 20;
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

type Draft = { id: number; question: string; options: string; correct_index: number; explanation: string };
const toLines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean);

function problem({ question, options, correct_index, explanation }: Draft): string | null {
  const count = toLines(options).length;
  if (question.trim().length < 5) return 'Tulis pertanyaannya.';
  if (count < 2 || count > 5) return 'Isi 2 sampai 5 pilihan jawaban.';
  if (correct_index > count) return 'Pilih jawaban yang benar.';
  return explanation.trim().length < 3 ? 'Tulis pembahasannya.' : null;
}

export function QuizEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAsync(useCallback(() => fetchQuizDraft(id), [id]));
  return (
    <Screen title="Soal Kuis" subtitle="Soal ditinjau bersama materinya." back={`/admin/content/${id}`} width="reading">
      <AsyncView state={state}>{(questions) => <Editor id={id} initial={questions} />}</AsyncView>
    </Screen>
  );
}

function Editor({ id, initial }: { id: string; initial: QuestionDraft[] }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Draft[]>(() => initial.map((item, i) => ({ ...item, id: i, options: item.options.join('\n') })));
  const [nextId, setNextId] = useState(initial.length);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);

  const change = (draftId: number, fields: Partial<Draft>) =>
    setDrafts((current) => current.map((draft) => (draft.id === draftId ? { ...draft, ...fields } : draft)));
  const add = () => {
    setDrafts([...drafts, { id: nextId, question: '', options: '', correct_index: 1, explanation: '' }]);
    setNextId(nextId + 1);
    setChecked(false);
  };
  const save = async () => {
    setChecked(true);
    if (drafts.some(problem)) return;
    setSaving(true);
    const result = await saveQuiz(
      id,
      drafts.map(({ question, options, correct_index, explanation }) => ({ question, options: toLines(options), correct_index, explanation })),
    );
    setSaving(false);
    setFailure(result);
    if (!result) router.replace(`/admin/content/${id}`);
  };

  return (
    <>
      {drafts.map((draft, i) => {
        const issue = checked ? problem(draft) : null;
        const options = toLines(draft.options).slice(0, 5);
        return (
          <Card key={draft.id} style={styles.card}>
            <Text variant="subheading">Soal {i + 1}</Text>
            <TextArea label={`Pertanyaan ${i + 1}`} value={draft.question} onChangeText={(question) => change(draft.id, { question })} rows={2} maxLength={500} />
            <TextArea label={`Pilihan jawaban ${i + 1}`} value={draft.options} onChangeText={(text) => change(draft.id, { options: text })} rows={4} hint="Satu pilihan per baris, 2 sampai 5 pilihan." />
            {options.length > 1 && (
              <View style={styles.group}>
                <Text variant="label">Jawaban yang benar</Text>
                <ChipTabs
                  label={`Jawaban benar ${i + 1}`}
                  options={options.map((_, n) => ({ value: String(n + 1), label: LETTERS[n] ?? '' }))}
                  value={String(draft.correct_index)}
                  onChange={(value) => change(draft.id, { correct_index: Number(value) })}
                />
                <Text variant="helper">{options[draft.correct_index - 1]}</Text>
              </View>
            )}
            <TextArea label={`Pembahasan ${i + 1}`} value={draft.explanation} onChangeText={(explanation) => change(draft.id, { explanation })} rows={2} maxLength={1000} />
            {issue && <Notice tone="error">{issue}</Notice>}
            <Button title={`Hapus soal ${i + 1}`} variant="secondary" onPress={() => setDrafts(drafts.filter((item) => item.id !== draft.id))} />
          </Card>
        );
      })}
      {drafts.length < MAX_QUESTIONS && <Button title="Tambah soal" variant="secondary" onPress={add} />}
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <Button title="Simpan soal" loading={saving} onPress={() => void save()} />
    </>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.lg, padding: spacing.xl }, group: { gap: spacing.sm } });
