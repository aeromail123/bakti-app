import { fetchContents } from '@/features/learning/learning-service';
import { unwrap, writeFailure, type Failure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { QuizQuestion, QuizResult } from '@/types/database';

export const fetchQuizzes = () => fetchContents({ withQuiz: true, limit: 50 });

export async function fetchAttempts() {
  const attempts = unwrap(
    await supabase.from('quiz_attempts').select('id, content_id, score, total, created_at').order('created_at', { ascending: false }).limit(50),
  );
  const ids = [...new Set(attempts.map((attempt) => attempt.content_id))];
  if (!ids.length) return [];
  const titles = new Map(unwrap(await supabase.from('learning_contents').select('id, title').in('id', ids)).map(({ id, title }) => [id, title]));
  // Materi yang sudah diarsipkan tidak terbaca lagi; hasilnya tetap ditampilkan.
  return attempts.map((attempt) => ({ ...attempt, title: titles.get(attempt.content_id) ?? null }));
}

export async function fetchQuiz(id: string) {
  const [content, questions] = await Promise.all([
    supabase.from('learning_contents').select('title').eq('status', 'published').eq('id', id).maybeSingle(),
    supabase.from('quiz_questions').select('position, question, options').eq('content_id', id).order('position'),
  ]);
  return { title: unwrap(content).title, questions: unwrap(questions) };
}

/** `answers` memakai nomor pilihan yang dimulai dari 1, sesuai urutan soal. */
export async function submitQuiz(id: string, answers: number[]): Promise<QuizResult | Failure> {
  const result = await supabase.rpc('submit_quiz', { p_content_id: id, p_answers: answers });
  const failure = writeFailure(result, { ANSWERS_INCOMPLETE: 'Soal kuis baru saja diperbarui. Muat ulang halaman ini.', NOT_FOUND: 'Kuis ini sudah tidak tersedia.' });
  return failure ?? unwrap(result);
}

export type QuestionDraft = Omit<QuizQuestion, 'content_id' | 'position'>;

export const fetchQuizDraft = async (id: string): Promise<QuestionDraft[]> =>
  unwrap(await supabase.rpc('quiz_for_staff', { p_content_id: id })).map(({ question, options, correct_index, explanation }) => ({
    question,
    options,
    correct_index,
    explanation,
  }));

export const saveQuiz = async (id: string, questions: QuestionDraft[]) =>
  writeFailure(await supabase.rpc('save_quiz', { p_content_id: id, p_questions: questions }), {
    INVALID_STATUS: 'Soal hanya bisa diubah selama materi masih draf.',
    FORBIDDEN: 'Kamu tidak punya izin untuk tindakan ini.',
  });
