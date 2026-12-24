import type { IconName } from '@/components/ui/icon-badge';
import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { Collection, ContentType, Difficulty, LearningContent, LearningProgress } from '@/types/database';

export const CONTENT_TYPES = [
  { value: 'article', label: 'Artikel' },
  { value: 'video', label: 'Video' },
  { value: 'audio', label: 'Audio' },
] as const satisfies readonly { value: ContentType; label: string }[];
export const DIFFICULTIES = [
  { value: 'dasar', label: 'Dasar' },
  { value: 'menengah', label: 'Menengah' },
  { value: 'lanjutan', label: 'Lanjutan' },
] as const satisfies readonly { value: Difficulty; label: string }[];

/** Rak materi di halaman Belajar. Rak parenting tampil di Mode Orang Tua. */
export const COLLECTIONS = [
  { value: 'learning', label: 'Ilmu Islam' },
  { value: 'story', label: 'Cerita' },
  { value: 'lifestyle', label: 'Gaya Hidup' },
  { value: 'growth', label: 'Perjalanan Diri' },
] as const satisfies readonly { value: Collection; label: string }[];

const ICONS: Record<ContentType, IconName> = { article: 'file-text', video: 'play-circle', audio: 'headphones' };
export const contentIcon = (type: ContentType) => ICONS[type];
export const labelOf = <T extends string>(options: readonly { value: T; label: string }[], value: T) =>
  options.find((option) => option.value === value)?.label ?? value;

// Isi materi tidak ikut diambil di daftar agar tetap ringan.
const CARD_COLUMNS = 'id, category_key, content_type, title, summary, difficulty, duration_minutes' as const;
export type ContentCard = Pick<
  LearningContent,
  'id' | 'category_key' | 'content_type' | 'title' | 'summary' | 'difficulty' | 'duration_minutes'
>;
export const describe = (content: ContentCard) =>
  `${labelOf(CONTENT_TYPES, content.content_type)} · ${labelOf(DIFFICULTIES, content.difficulty)} · ${content.duration_minutes} menit`;

export const PAGE_SIZE = 20;

export const fetchCategories = async () => unwrap(await supabase.from('content_categories').select('*').order('sort_order'));

export async function fetchContents(filter: { search?: string; categories?: string[]; withQuiz?: boolean; limit: number }): Promise<ContentCard[]> {
  let query = supabase.from('learning_contents').select(CARD_COLUMNS).eq('status', 'published');
  if (filter.categories) query = query.in('category_key', filter.categories);
  if (filter.withQuiz) query = query.gt('question_count', 0);
  // Tanda baca punya arti khusus dalam filter, jadi hanya kata yang dicocokkan, secara berurutan.
  const search = (filter.search ?? '').match(/[\p{L}\p{N}]+/gu)?.join('%');
  if (search) query = query.or(`title.ilike.%${search}%,summary.ilike.%${search}%`);
  return unwrap(await query.order('published_at', { ascending: false }).limit(filter.limit));
}

export async function fetchSaved(kind: 'bookmark' | 'history'): Promise<ContentCard[]> {
  let query = supabase.from('learning_progress').select('content_id');
  if (kind === 'bookmark') query = query.eq('bookmarked', true);
  const ids = unwrap(await query.order('last_opened_at', { ascending: false }).limit(50)).map((row) => row.content_id);
  if (!ids.length) return [];
  const contents = unwrap(await supabase.from('learning_contents').select(CARD_COLUMNS).eq('status', 'published').in('id', ids));
  return contents.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

export type OpenedContent = { content: LearningContent; progress: Pick<LearningProgress, 'bookmarked' | 'completed_at'>; related: ContentCard[] };

export async function openContent(id: string): Promise<OpenedContent> {
  const content = unwrap(await supabase.from('learning_contents').select('*').eq('status', 'published').eq('id', id).maybeSingle());
  const [progress, related] = await Promise.all([
    supabase
      .from('learning_progress')
      .upsert({ content_id: id, last_opened_at: new Date().toISOString() }, { onConflict: 'user_id,content_id' })
      .select('bookmarked, completed_at')
      .maybeSingle(),
    fetchContents({ categories: [content.category_key], limit: 4 }),
  ]);
  return { content, progress: progress.data ?? { bookmarked: false, completed_at: null }, related: related.filter((item) => item.id !== id).slice(0, 3) };
}

export const updateProgress = async (id: string, change: { bookmarked: boolean } | { completed_at: string | null }) =>
  writeFailure(await supabase.from('learning_progress').upsert({ content_id: id, ...change }, { onConflict: 'user_id,content_id' }));
