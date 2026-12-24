import * as Linking from 'expo-linking';

import { PRIVACY_VERSION, TERMS_VERSION } from '@/constants/legal';
import { parseDateInput } from '@/lib/date';
import { setRememberMe } from '@/lib/session-storage';
import { supabase } from '@/lib/supabase';

import { normalizeEmail, normalizePhone, type JoinValues, type RegisterValues } from '../validations/auth';
import { toAuthFailure, type AuthFailure } from './auth-errors';

/** Semua fungsi mengembalikan null bila berhasil, atau pesan kegagalan yang aman ditampilkan. */
type Result = Promise<AuthFailure | null>;

async function run(action: () => PromiseLike<{ error: unknown }>): Result {
  try {
    const { error } = await action();
    return error ? toAuthFailure(error) : null;
  } catch (error) {
    return toAuthFailure(error);
  }
}

const confirmUrl = () => Linking.createURL('/auth/callback');
const resetUrl = () => Linking.createURL('/reset-password');

export function signIn(email: string, password: string, remember: boolean): Result {
  setRememberMe(remember);
  return run(() => supabase.auth.signInWithPassword({ email: normalizeEmail(email), password }));
}

// Trigger database memakai `data` untuk membuat profil dan bukti persetujuan.
function register(values: Pick<RegisterValues, 'email' | 'password' | 'fullName'>, data: Record<string, string | null>): Result {
  setRememberMe(true);
  return run(() =>
    supabase.auth.signUp({
      email: normalizeEmail(values.email),
      password: values.password,
      options: {
        emailRedirectTo: confirmUrl(),
        data: { full_name: values.fullName.trim(), ...data, terms_version: TERMS_VERSION, privacy_version: PRIVACY_VERSION },
      },
    }),
  );
}

export const signUp = (values: RegisterValues): Result =>
  register(values, { phone: normalizePhone(values.phone), birth_date: parseDateInput(values.birthDate) });

/** Akun remaja dengan kode dari orang tua. Kode dan email diperiksa database. */
export async function signUpWithInvite(values: JoinValues): Result {
  const failure = await register(values, { invite_code: values.code });
  // Alasan penolakan dari database tidak ikut terkirim, jadi pesannya disusun di sini.
  return failure?.code === 'rejected_by_database'
    ? { ...failure, message: 'Kode tidak berlaku. Pastikan kode dan email sama persis dengan yang dimasukkan orang tuamu, atau minta kode baru.' }
    : failure;
}

export const resendConfirmation = (email: string): Result =>
  run(() => supabase.auth.resend({ type: 'signup', email: normalizeEmail(email), options: { emailRedirectTo: confirmUrl() } }));

export const requestPasswordReset = (email: string): Result =>
  run(() => supabase.auth.resetPasswordForEmail(normalizeEmail(email), { redirectTo: resetUrl() }));

export type EmailLinkType = 'email' | 'recovery';

/** Memeriksa token sekali pakai dari tautan email. Bisa dibuka di perangkat mana pun. */
export const verifyEmailLink = (tokenHash: string, type: EmailLinkType): Result =>
  run(() => supabase.auth.verifyOtp({ token_hash: tokenHash, type }));

/** Tautan bentuk lama (`?code=`), hanya berlaku di browser yang memintanya. */
export const exchangeEmailLink = (code: string): Result => run(() => supabase.auth.exchangeCodeForSession(code));

export async function updatePassword(password: string): Result {
  const failure = await run(() => supabase.auth.updateUser({ password }));
  // Keluarkan perangkat lain: password mungkin diganti karena akun diakses orang lain.
  if (!failure) await run(() => supabase.auth.signOut({ scope: 'others' }));
  return failure;
}

/** Memastikan yang memegang perangkat memang pemilik akun sebelum tindakan berisiko. */
export async function verifyPassword(email: string, password: string): Result {
  const failure = await run(() => supabase.auth.signInWithPassword({ email, password }));
  return failure?.code === 'invalid_credentials' ? { ...failure, message: 'Password saat ini salah.' } : failure;
}

export const signOut = (): Result => run(() => supabase.auth.signOut({ scope: 'local' }));
