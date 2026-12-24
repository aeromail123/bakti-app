import type { IconName } from '@/components/ui/icon-badge';
import { formatDateLong, startOfWeek } from '@/lib/date';
import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { Activity, ActivityCategory, ActivityFields } from '@/types/database';

export const MISSION_CATEGORIES = [
  { value: 'family', label: 'Keluarga', icon: 'home' },
  { value: 'speech', label: 'Perkataan', icon: 'message-circle' },
  { value: 'responsibility', label: 'Tanggung jawab', icon: 'check-square' },
  { value: 'learning', label: 'Belajar', icon: 'book-open' },
  { value: 'cleanliness', label: 'Kebersihan', icon: 'droplet' },
  { value: 'friendship', label: 'Pertemanan', icon: 'users' },
  { value: 'worship', label: 'Ibadah', icon: 'sun' },
  { value: 'social', label: 'Sosial', icon: 'heart' },
] as const satisfies readonly { value: ActivityCategory; label: string; icon: IconName }[];

export const MISSION_PERIODS = [
  { value: 'daily', label: 'Harian' },
  { value: 'weekly', label: 'Mingguan' },
] as const satisfies readonly { value: Activity['period']; label: string }[];

export const missionIcon = (category: ActivityCategory): IconName => MISSION_CATEGORIES.find((item) => item.value === category)?.icon ?? 'star';
export const missionPeriod = (mission: Pick<Activity, 'period'>, today: string) => (mission.period === 'daily' ? today : startOfWeek(today));
export const missionSchedule = ({ starts_on, ends_on }: Pick<Activity, 'starts_on' | 'ends_on'>) =>
  [starts_on && `Mulai ${formatDateLong(starts_on)}`, ends_on && `Berakhir ${formatDateLong(ends_on)}`].filter(Boolean).join(' · ');

export type Mission = Activity & { done: boolean };

/** Misi yang berlaku hari ini, beserta status selesainya pada periode berjalan. */
export async function fetchMissions(today: string): Promise<Mission[]> {
  const [missions, completions] = await Promise.all([
    supabase.from('activities').select('*').eq('status', 'published').order('created_at'),
    supabase.from('activity_completions').select('activity_id, period_start').in('period_start', [...new Set([today, startOfWeek(today)])]),
  ]);
  const done = unwrap(completions);
  return unwrap(missions)
    .filter(({ starts_on, ends_on }) => (!starts_on || starts_on <= today) && (!ends_on || ends_on >= today))
    .map((mission) => ({
      ...mission,
      done: done.some((row) => row.activity_id === mission.id && row.period_start === missionPeriod(mission, today)),
    }));
}

export async function fetchMissionHistory() {
  const completions = unwrap(
    await supabase.from('activity_completions').select('activity_id, period_start').order('period_start', { ascending: false }).limit(100),
  );
  const ids = [...new Set(completions.map((row) => row.activity_id))];
  if (!ids.length) return [];
  const missions = new Map(unwrap(await supabase.from('activities').select('*').in('id', ids)).map((mission) => [mission.id, mission]));
  return completions.map((row) => ({ ...row, mission: missions.get(row.activity_id) ?? null }));
}

export async function setMissionDone(mission: Activity, today: string, done: boolean) {
  const completions = supabase.from('activity_completions');
  const row = { activity_id: mission.id, period_start: missionPeriod(mission, today) };
  return writeFailure(done ? await completions.insert(row) : await completions.delete().match(row));
}

export const fetchManagedMissions = async (status: Activity['status']) =>
  unwrap(await supabase.from('activities').select('*').eq('status', status).order('updated_at', { ascending: false }).limit(100));

export const fetchManagedMission = async (id: string) => unwrap(await supabase.from('activities').select('*').eq('id', id).maybeSingle());

export async function saveMission(id: string | null, fields: ActivityFields) {
  const activities = supabase.from('activities');
  return writeFailure(id ? await activities.update(fields).eq('id', id) : await activities.insert(fields));
}
