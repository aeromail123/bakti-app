import { PRIVACY_VERSION, TERMS_VERSION } from '@/constants/legal';
import { signOut, updatePassword, verifyPassword } from '@/features/auth/services/auth-service';
import { normalizePhone, type ProfileValues } from '@/features/auth/validations/auth';
import { writeFailure, type Failure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { AccountSummary, Profile } from '@/types/database';

// Semua aturan di sini juga ditegakkan database (RLS dan fungsi); aplikasi hanya menerjemahkan pesannya.
const MESSAGES: Record<string, string> = {
  UNDERAGE: 'Akun mandiri hanya untuk usia 18 tahun ke atas. Akun remaja dibuat bersama orang tua.',
  CONSENT_REQUIRED: 'Dokumen baru saja diperbarui. Muat ulang aplikasi, lalu setujui versi terbaru.',
  REAUTHENTICATION_REQUIRED: 'Masukkan password sekali lagi untuk melanjutkan.',
  HAS_CHILD_ACCOUNT: 'Anakmu masih punya akun di bawah tanggung jawabmu. Hapus akunnya atau undang orang tua kedua lebih dulu lewat menu Keluarga.',
  LAST_SUPER_ADMIN: 'Kamu satu-satunya Super Admin. Berikan role itu ke orang lain sebelum menghapus akun.',
};

export type Account = { profile: Profile; summary: AccountSummary };

export async function fetchAccount(userId: string): Promise<Account | null> {
  const [profile, summary] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.rpc('my_account'),
  ]);
  return profile.data && summary.data ? { profile: profile.data, summary: summary.data } : null;
}

export async function updateProfile(userId: string, values: ProfileValues): Promise<Failure | null> {
  const result = await supabase
    .from('profiles')
    .update({ full_name: values.fullName.trim(), phone: normalizePhone(values.phone) })
    .eq('id', userId);
  return writeFailure(result, MESSAGES);
}

export async function completeOnboarding(birthDate: string | null, focusAreas: string[], consented: boolean): Promise<Failure | null> {
  const result = await supabase.rpc('complete_onboarding', {
    p_birth_date: birthDate,
    p_focus_areas: focusAreas,
    p_terms_version: consented ? TERMS_VERSION : null,
    p_privacy_version: consented ? PRIVACY_VERSION : null,
  });
  return writeFailure(result, MESSAGES);
}

export async function changePassword(email: string, current: string, next: string): Promise<Failure | null> {
  return (await verifyPassword(email, current)) ?? (await updatePassword(next));
}

export async function deleteAccount(email: string, password: string): Promise<Failure | null> {
  const denied = await verifyPassword(email, password);
  if (denied) return denied;
  const failure = writeFailure(await supabase.rpc('delete_my_account'), MESSAGES);
  if (failure) return failure;
  await signOut(); // membersihkan sesi di perangkat ini
  return null;
}
