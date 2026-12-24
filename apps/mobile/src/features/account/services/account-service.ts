import type { PostgrestError } from '@supabase/supabase-js';

import { PRIVACY_VERSION, TERMS_VERSION } from '@/constants/legal';
import { OFFLINE_MESSAGE, type AuthFailure } from '@/features/auth/services/auth-errors';
import { signOut, updatePassword, verifyPassword } from '@/features/auth/services/auth-service';
import { normalizePhone, type ProfileValues } from '@/features/auth/validations/auth';
import { supabase } from '@/lib/supabase';
import type { AccountSummary, Profile } from '@/types/database';

// Semua aturan di sini juga ditegakkan database (RLS dan fungsi); aplikasi hanya menerjemahkan pesannya.
const MESSAGES: Record<string, string> = {
  UNDERAGE: 'Akun mandiri hanya untuk usia 18 tahun ke atas. Akun remaja nantinya dibuat bersama orang tua.',
  CONSENT_REQUIRED: 'Dokumen baru saja diperbarui. Muat ulang aplikasi, lalu setujui versi terbaru.',
  REAUTHENTICATION_REQUIRED: 'Masukkan password sekali lagi untuk melanjutkan.',
  LAST_SUPER_ADMIN: 'Kamu satu-satunya Super Admin. Berikan role itu ke orang lain sebelum menghapus akun.',
};

function toFailure(error: PostgrestError, status: number): AuthFailure {
  if (status === 0) return { code: 'offline', message: OFFLINE_MESSAGE };
  return { code: error.message, message: MESSAGES[error.message] ?? 'Permintaan belum berhasil. Coba lagi beberapa saat lagi.' };
}

export type Account = { profile: Profile; summary: AccountSummary };

export async function fetchAccount(userId: string): Promise<Account | null> {
  const [profile, summary] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.rpc('my_account'),
  ]);
  return profile.data && summary.data ? { profile: profile.data, summary: summary.data } : null;
}

export async function updateProfile(userId: string, values: ProfileValues): Promise<AuthFailure | null> {
  const { error, status } = await supabase
    .from('profiles')
    .update({ full_name: values.fullName.trim(), phone: normalizePhone(values.phone) })
    .eq('id', userId);
  return error && toFailure(error, status);
}

export async function completeOnboarding(birthDate: string | null, focusAreas: string[], consented: boolean): Promise<AuthFailure | null> {
  const { error, status } = await supabase.rpc('complete_onboarding', {
    p_birth_date: birthDate,
    p_focus_areas: focusAreas,
    p_terms_version: consented ? TERMS_VERSION : null,
    p_privacy_version: consented ? PRIVACY_VERSION : null,
  });
  return error && toFailure(error, status);
}

export async function changePassword(email: string, current: string, next: string): Promise<AuthFailure | null> {
  return (await verifyPassword(email, current)) ?? (await updatePassword(next));
}

export async function deleteAccount(email: string, password: string): Promise<AuthFailure | null> {
  const denied = await verifyPassword(email, password);
  if (denied) return denied;
  const { error, status } = await supabase.rpc('delete_my_account');
  if (error) return toFailure(error, status);
  await signOut(); // membersihkan sesi di perangkat ini
  return null;
}
