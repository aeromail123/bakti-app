import type { IconName } from '@/components/ui/icon-badge';
import { verifyPassword } from '@/features/auth/services/auth-service';
import { missionPeriod } from '@/features/missions/mission-service';
import { unwrap, writeFailure, type Failure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { Activity, EventFields, Family, FamilyEvent, Relation } from '@/types/database';

const MESSAGES: Record<string, string> = {
  FORBIDDEN: 'Tindakan ini hanya untuk orang tua di keluarga ini.',
  ADULT_ONLY: 'Mode Orang Tua hanya untuk pengguna dewasa.',
  ALREADY_IN_FAMILY: 'Kamu sudah tergabung dalam keluarga.',
  NOT_A_CHILD: 'Tanggal lahir harus menunjukkan usia di bawah 18 tahun.',
  CONSENT_REQUIRED: 'Persetujuanmu diperlukan untuk melanjutkan.',
  TOO_MANY_CHILDREN: 'Jumlah profil anak sudah mencapai batas.',
  CHILD_HAS_ACCOUNT: 'Anak ini sudah punya akun sendiri.',
  FEATURE_DISABLED: 'Akun remaja belum dibuka.',
  AGE_NOT_ALLOWED: 'Akun sendiri hanya untuk usia 13 sampai 17 tahun.',
  INVALID_EMAIL: 'Format email belum benar.',
  INVALID_INVITE: 'Kode tidak berlaku untuk emailmu. Minta kode baru.',
  REAUTHENTICATION_REQUIRED: 'Masukkan password sekali lagi untuk melanjutkan.',
  HAS_CHILD_ACCOUNT: 'Anakmu masih punya akun di bawah tanggung jawabmu. Hapus akunnya atau undang orang tua kedua lebih dulu.',
};

export const RELATIONS = [
  { value: 'mother', label: 'Ibu' },
  { value: 'father', label: 'Ayah' },
  { value: 'guardian', label: 'Wali' },
] as const satisfies readonly { value: Relation; label: string }[];

export const EVENT_KINDS = [
  { value: 'activity', label: 'Kegiatan', icon: 'sun' },
  { value: 'challenge', label: 'Tantangan bersama', icon: 'flag' },
  { value: 'event', label: 'Acara', icon: 'calendar' },
] as const satisfies readonly { value: EventFields['kind']; label: string; icon: IconName }[];
export const eventIcon = (kind: EventFields['kind']): IconName => EVENT_KINDS.find((item) => item.value === kind)?.icon ?? 'calendar';

/** Dibungkus agar "belum punya keluarga" berbeda dari "belum dimuat". */
export async function fetchFamily(): Promise<{ family: Family | null }> {
  const { data, error } = await supabase.rpc('my_family');
  if (error) throw error;
  return { family: data };
}

export const startFamily = async (name: string, relation: Relation) =>
  writeFailure(await supabase.rpc('start_family', { p_name: name, p_relation: relation }), MESSAGES);
export const joinFamily = async (code: string, relation: Relation) =>
  writeFailure(await supabase.rpc('accept_parent_invite', { p_code: code, p_relation: relation }), MESSAGES);
export const saveChild = async (id: string | null, name: string, birthDate: string, consent: boolean) =>
  writeFailure(await supabase.rpc('save_child', { p_id: id, p_full_name: name, p_birth_date: birthDate, p_consent: consent }), MESSAGES);
export const setChildAccess = async (id: string, active: boolean) =>
  writeFailure(await supabase.rpc('set_child_access', { p_child_id: id, p_active: active }), MESSAGES);
export const setMySharing = async (learning: boolean, activity: boolean) =>
  writeFailure(await supabase.rpc('set_my_sharing', { p_learning: learning, p_activity: activity }), MESSAGES);
export const deleteChild = async (id: string, email: string, password: string) =>
  (await verifyPassword(email, password)) ?? writeFailure(await supabase.rpc('delete_child', { p_child_id: id }), MESSAGES);
export const leaveFamily = async (email: string, password: string) =>
  (await verifyPassword(email, password)) ?? writeFailure(await supabase.rpc('leave_family'), MESSAGES);

export async function createInvite(childId: string | null, email: string, consent: boolean): Promise<{ invite: string } | Failure> {
  const result = await supabase.rpc('create_invite', { p_child_id: childId, p_email: email, p_consent: consent });
  return writeFailure(result, MESSAGES) ?? { invite: unwrap(result) };
}

export const isFeatureEnabled = async (key: string) =>
  ({ enabled: unwrap(await supabase.from('feature_configurations').select('enabled').eq('key', key).maybeSingle()).enabled });

export const fetchChildSummary = async (id: string) => unwrap(await supabase.rpc('child_summary', { p_child_id: id }));

export const fetchChildRecords = async (childId: string, periods: string[]) =>
  unwrap(await supabase.from('child_activity_records').select('activity_id, period_start').eq('child_id', childId).in('period_start', periods));

export async function setChildMission(childId: string, mission: Activity, today: string, done: boolean) {
  const row = { child_id: childId, activity_id: mission.id, period_start: missionPeriod(mission, today) };
  const records = supabase.from('child_activity_records');
  return writeFailure(done ? await records.insert(row) : await records.delete().match(row));
}

export const fetchConsents = async () => unwrap(await supabase.from('consent_records').select('*').order('created_at', { ascending: false }).limit(100));

export async function fetchEvents(from: string, until: string | null, limit: number): Promise<FamilyEvent[]> {
  let query = supabase.from('family_events').select('*').gte('event_date', from);
  if (until) query = query.lt('event_date', until);
  return unwrap(await query.order('event_date').limit(limit));
}
export async function fetchEvent(id: string) {
  const [event, participants] = await Promise.all([
    supabase.from('family_events').select('*').eq('id', id).maybeSingle(),
    supabase.from('family_event_participants').select('user_id').eq('event_id', id),
  ]);
  return { event: unwrap(event), participants: unwrap(participants).map((row) => row.user_id) };
}
export async function saveEvent(id: string | null, familyId: string, fields: EventFields) {
  const events = supabase.from('family_events');
  return writeFailure(id ? await events.update(fields).eq('id', id) : await events.insert({ ...fields, family_id: familyId }));
}
export const deleteEvent = async (id: string) => writeFailure(await supabase.from('family_events').delete().eq('id', id));
export async function setJoined(eventId: string, userId: string, joined: boolean) {
  const participants = supabase.from('family_event_participants');
  return writeFailure(joined ? await participants.insert({ event_id: eventId }) : await participants.delete().match({ event_id: eventId, user_id: userId }));
}

export const fetchAppreciations = async () =>
  unwrap(await supabase.from('appreciations').select('*').order('created_at', { ascending: false }).limit(100));
export const sendAppreciation = async (familyId: string, to: { user: string | null; child: string | null }, message: string, onWall: boolean) =>
  writeFailure(await supabase.from('appreciations').insert({ family_id: familyId, to_user: to.user, to_child: to.child, message, on_wall: onWall }));
export const setOnWall = async (id: string, onWall: boolean) => writeFailure(await supabase.from('appreciations').update({ on_wall: onWall }).eq('id', id));
export const deleteAppreciation = async (id: string) => writeFailure(await supabase.from('appreciations').delete().eq('id', id));

/** Nama anggota berdasarkan kode akun. */
export const memberName = (family: Family, userId: string | null) =>
  family.parents.find((parent) => parent.user_id === userId)?.name ?? family.children.find((child) => child.user_id === userId)?.name ?? 'Mantan anggota';
