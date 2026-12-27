import { unwrap, writeFailure, type Failure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { LearningPath, LearningPathFields } from '@/types/database';

import type { ContentCard } from './learning-service';

const MESSAGES: Record<string, string> = {
  PATH_INCOMPLETE: 'Jalur harus berisi minimal dua materi yang semuanya sudah terbit.',
  INVALID_STATUS: 'Jalur ini sedang terbit. Tarik dulu sebelum mengubahnya.',
  FORBIDDEN: 'Kamu tidak punya izin untuk ini.',
};
const CARD = 'id, category_key, content_type, title, summary, difficulty, duration_minutes' as const;

export type PathStep = ContentCard & { completed: boolean };
export type PathWithSteps = LearningPath & { steps: PathStep[] };

/** Jalur beserta materinya sesuai urutan. Materi yang sudah ditarik dari penerbitan tidak ikut tampil. */
export async function fetchPaths(onlyPublished: boolean): Promise<PathWithSteps[]> {
  let query = supabase.from('learning_paths').select('*').order('title');
  if (onlyPublished) query = query.eq('published', true);
  const [paths, items] = await Promise.all([query, supabase.from('learning_path_items').select('path_id, content_id').order('position')]);
  const links = unwrap(items);
  const ids = [...new Set(links.map((link) => link.content_id))];
  if (!ids.length) return unwrap(paths).map((path) => ({ ...path, steps: [] }));
  const [contents, progress] = await Promise.all([
    supabase.from('learning_contents').select(CARD).eq('status', 'published').in('id', ids),
    supabase.from('learning_progress').select('content_id, completed_at').in('content_id', ids),
  ]);
  const cards = new Map(unwrap(contents).map((card) => [card.id, card]));
  const completed = new Set(unwrap(progress).flatMap((row) => (row.completed_at ? [row.content_id] : [])));
  return unwrap(paths).map((path) => ({
    ...path,
    steps: links.flatMap((link) => {
      const card = link.path_id === path.id ? cards.get(link.content_id) : undefined;
      return card ? [{ ...card, completed: completed.has(card.id) }] : [];
    }),
  }));
}

export async function savePath(id: string | null, fields: LearningPathFields, contentIds: string[]): Promise<{ id: string } | Failure> {
  const result = await supabase.rpc('save_learning_path', {
    p_id: id,
    p_title: fields.title,
    p_description: fields.description,
    p_age_groups: fields.age_groups,
    p_content_ids: contentIds,
  });
  return writeFailure(result, MESSAGES) ?? { id: unwrap(result) };
}
export const publishPath = async (id: string, published: boolean) => writeFailure(await supabase.rpc('publish_learning_path', { p_id: id, p_published: published }), MESSAGES);
