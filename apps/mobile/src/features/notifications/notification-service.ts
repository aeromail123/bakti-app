import type { IconName } from '@/components/ui/icon-badge';
import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { AnnouncementFields, AppNotification, NotificationPreferences } from '@/types/database';

export const NOTIFICATION_KINDS = [
  { value: 'family', label: 'Kegiatan dan apresiasi keluarga', icon: 'heart' },
  { value: 'achievement', label: 'Badge baru', icon: 'award' },
  { value: 'content', label: 'Materi baru', icon: 'book-open' },
  { value: 'info', label: 'Pengumuman aplikasi', icon: 'bell' },
] as const satisfies readonly { value: AppNotification['kind']; label: string; icon: IconName }[];
export const notificationIcon = (kind: AppNotification['kind']): IconName => NOTIFICATION_KINDS.find((item) => item.value === kind)?.icon ?? 'bell';

export const fetchNotifications = async () => unwrap(await supabase.rpc('my_notifications'));
export const markSeen = () => supabase.rpc('mark_notifications_seen');

const DEFAULTS: NotificationPreferences = { family: true, achievement: true, content: true, info: true };
export async function fetchPreferences(): Promise<NotificationPreferences> {
  const { data, error } = await supabase.from('notification_settings').select('family, achievement, content, info').maybeSingle();
  if (error) throw error;
  return data ?? DEFAULTS;
}
export const savePreferences = async (userId: string, preferences: NotificationPreferences) =>
  writeFailure(await supabase.from('notification_settings').upsert({ user_id: userId, ...preferences }, { onConflict: 'user_id' }));

export const fetchAnnouncements = async () =>
  unwrap(await supabase.from('announcements').select('*').eq('kind', 'info').order('publish_at', { ascending: false }).limit(50));
export const createAnnouncement = async (fields: AnnouncementFields) => writeFailure(await supabase.from('announcements').insert(fields));
export const deleteAnnouncement = async (id: string) => writeFailure(await supabase.from('announcements').delete().eq('id', id));
