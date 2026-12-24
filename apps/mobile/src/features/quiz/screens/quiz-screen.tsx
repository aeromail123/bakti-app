import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { ProgressBar } from '@/components/ui/progress';
import { RadioGroup } from '@/components/ui/radio-group';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';
import type { QuizQuestion, QuizResult } from '@/types/database';

import { fetchQuiz, submitQuiz } from '../quiz-service';

type Question = Pick<QuizQuestion, 'position' | 'question' | 'options'>;

export function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [session, setSession] = useState(0);
  const state = useAsync(useCallback(() => fetchQuiz(id), [id]));
  return (
    <Screen title="Kuis" back="/learn/quiz" width="reading">
      <AsyncView state={state}>
        {({ title, questions }) =>
          questions.length ? (
            <QuizSession key={session} id={id} title={title} questions={questions} restart={() => setSession(session + 1)} />
          ) : (
            <StateView icon="help-circle" title="Kuis belum tersedia" message="Materi ini belum memiliki soal." />
          )
        }
      </AsyncView>
    </Screen>
  );
}

type SessionProps = { id: string; title: string; questions: Question[]; restart: () => void };

function QuizSession({ id, title, questions, restart }: SessionProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [result, setResult] = useState<QuizResult | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (result) return <QuizReview id={id} questions={questions} answers={answers} result={result} restart={restart} />;

  const question = questions[index];
  if (!question) return null;
  const answer = answers[index] ?? null;
  const last = index === questions.length - 1;

  const next = async () => {
    if (!last) return setIndex(index + 1);
    setSubmitting(true);
    const response = await submitQuiz(id, answers.map((value) => (value ?? 0) + 1));
    setSubmitting(false);
    if ('code' in response) setFailure(response);
    else setResult(response);
  };

  return (
    <Card style={styles.card}>
      <Text variant="helper">{title}</Text>
      <Text variant="label" aria-live="polite">
        Soal {index + 1} dari {questions.length}
      </Text>
      <ProgressBar value={index + 1} max={questions.length} label="Kemajuan kuis" />
      <Text variant="subheading">{question.question}</Text>
      <RadioGroup
        label="Pilihan jawaban"
        options={question.options}
        value={answer}
        onChange={(value) => setAnswers((current) => current.map((old, i) => (i === index ? value : old)))}
      />
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <Button title={last ? 'Lihat hasil' : 'Lanjut'} disabled={answer === null} loading={submitting} onPress={() => void next()} />
      {index > 0 && <Button title="Sebelumnya" variant="secondary" disabled={submitting} onPress={() => setIndex(index - 1)} />}
    </Card>
  );
}

type ReviewProps = { id: string; questions: Question[]; answers: (number | null)[]; result: QuizResult; restart: () => void };

function QuizReview({ id, questions, answers, result, restart }: ReviewProps) {
  const router = useRouter();
  return (
    <>
      <Card style={styles.card}>
        <Text variant="title">
          {result.score} dari {result.total} benar
        </Text>
        <Text>{result.score === result.total ? 'Kamu memahami materi ini dengan baik.' : 'Baca pembahasannya, lalu ulangi bila perlu.'}</Text>
      </Card>
      {questions.map((question, i) => {
        const review = result.review.find(({ position }) => position === question.position);
        return (
          <Card key={question.position} style={styles.card}>
            <Text variant="label">
              {i + 1}. {question.question}
            </Text>
            <RadioGroup
              label={`Jawaban soal ${i + 1}`}
              options={question.options}
              value={answers[i] ?? null}
              onChange={() => undefined}
              correct={(review?.correct_index ?? 0) - 1}
            />
            <View>
              <Text variant="label">Pembahasan</Text>
              <Text>{review?.explanation}</Text>
            </View>
          </Card>
        );
      })}
      <Button title="Baca materinya" onPress={() => router.navigate(`/learn/${id}`)} />
      <Button title="Ulangi kuis" variant="secondary" onPress={restart} />
    </>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.lg, padding: spacing.xl } });
