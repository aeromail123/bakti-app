import { OFFLINE_MESSAGE, type AuthFailure } from '@/features/auth/services/auth-errors';
import { normalizePhone, type ProfileValues } from '@/features/auth/validations/auth';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types/database';

// Hak akses dijaga server (RLS): pengguna hanya bisa membaca dan mengubah profilnya sendiri.

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  return data;
}

export async function updateProfile(userId: string, values: ProfileValues): Promise<{ data: Profile } | { failure: AuthFailure }> {
  const { data, status } = await supabase
    .from('profiles')
    .update({ full_name: values.fullName.trim(), phone: normalizePhone(values.phone) ?? undefined })
    .eq('id', userId)
    .select()
    .maybeSingle();
  if (data) return { data };
  return status === 0
    ? { failure: { code: 'offline', message: OFFLINE_MESSAGE } }
    : { failure: { code: 'unknown', message: 'Perubahan belum tersimpan. Coba lagi beberapa saat lagi.' } };
}
