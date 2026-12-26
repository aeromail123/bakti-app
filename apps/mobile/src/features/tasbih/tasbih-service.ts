import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { TasbihSession } from '@/types/database';

export type NewSession = Pick<TasbihSession, 'id' | 'dhikr' | 'count' | 'target' | 'performed_on'>;

export const fetchSessions = async (): Promise<TasbihSession[]> =>
  unwrap(await supabase.from('tasbih_sessions').select('*').order('created_at', { ascending: false }).limit(100));

/** Nomor sesi dibuat di perangkat, jadi mengirim ulang setelah koneksi putus tidak mencatat dua kali. */
export const saveSession = async (session: NewSession) =>
  writeFailure(await supabase.from('tasbih_sessions').upsert(session, { onConflict: 'id', ignoreDuplicates: true }));

export const deleteAllSessions = async (userId: string) => writeFailure(await supabase.from('tasbih_sessions').delete().eq('user_id', userId));
