import type { IconName } from '@/components/ui/icon-badge';
import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { AchievementLevel, Badge, BadgeFields, Metric, MilestoneFields } from '@/types/database';

export const METRICS = [
  { value: 'missions', label: 'Misi', icon: 'flag' },
  { value: 'habits', label: 'Kebiasaan', icon: 'check-square' },
  { value: 'lessons', label: 'Materi', icon: 'book-open' },
  { value: 'quizzes', label: 'Kuis', icon: 'help-circle' },
  { value: 'reflections', label: 'Refleksi', icon: 'edit-3' },
] as const satisfies readonly { value: Metric; label: string; icon: IconName }[];

export type EarnedBadge = Badge & { awarded_at: string | null };
export type Achievements = {
  metrics: Record<Metric, number>;
  steps: number;
  badges: EarnedBadge[];
  level: AchievementLevel | null;
  next: AchievementLevel | null;
};

/** Memperbarui badge, lalu mengambil ringkasan pencapaian sendiri. */
export async function fetchAchievements(): Promise<Achievements> {
  const { metrics, steps } = unwrap(await supabase.rpc('refresh_my_achievements'));
  const [badges, mine, levels] = await Promise.all([
    supabase.from('badges').select('*').order('threshold'),
    supabase.from('user_badges').select('badge_id, awarded_at'),
    supabase.from('achievement_levels').select('*').order('min_steps'),
  ]);
  const awarded = new Map(unwrap(mine).map((row) => [row.badge_id, row.awarded_at]));
  const all = unwrap(levels);
  return {
    metrics,
    steps,
    badges: unwrap(badges)
      .map((badge) => ({ ...badge, awarded_at: awarded.get(badge.id) ?? null }))
      .filter((badge) => badge.is_active || badge.awarded_at),
    level: all.filter((level) => level.min_steps <= steps).at(-1) ?? null,
    next: all.find((level) => level.min_steps > steps) ?? null,
  };
}

export const fetchWeeklyStats = async (today: string) => unwrap(await supabase.rpc('my_weekly_stats', { p_today: today, p_weeks: 8 }));

export const fetchMilestones = async () =>
  unwrap(await supabase.from('milestones').select('*').order('reached_on', { ascending: false }).limit(200));
export const fetchMilestone = async (id: string) =>
  unwrap(await supabase.from('milestones').select('title, note, reached_on').eq('id', id).maybeSingle());
export async function saveMilestone(id: string | null, fields: MilestoneFields) {
  const milestones = supabase.from('milestones');
  return writeFailure(id ? await milestones.update(fields).eq('id', id) : await milestones.insert(fields));
}
export const deleteMilestone = async (id: string) => writeFailure(await supabase.from('milestones').delete().eq('id', id));

export const fetchBadges = async () => unwrap(await supabase.from('badges').select('*').order('metric').order('threshold'));
export const fetchBadge = async (id: string) => unwrap(await supabase.from('badges').select('*').eq('id', id).maybeSingle());
export const fetchLevels = async () => unwrap(await supabase.from('achievement_levels').select('*').order('level'));

// Kode 23505 dari Postgres berarti nilainya sudah dipakai baris lain.
const duplicate = (code: string | undefined, message: string) => (code === '23505' ? { code, message } : null);

export async function saveBadge(id: string | null, fields: BadgeFields) {
  const badges = supabase.from('badges');
  const result = id ? await badges.update(fields).eq('id', id) : await badges.insert(fields);
  return duplicate(result.error?.code, 'Nama badge ini sudah dipakai.') ?? writeFailure(result);
}
export async function saveLevel(level: number, fields: { name: string; min_steps: number }) {
  const result = await supabase.from('achievement_levels').update(fields).eq('level', level);
  return duplicate(result.error?.code, 'Jumlah langkah ini sudah dipakai level lain.') ?? writeFailure(result);
}
