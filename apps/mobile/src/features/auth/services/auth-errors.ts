import { isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js';

import { OFFLINE_MESSAGE, type Failure } from '@/lib/db';

const GENERIC = 'Terjadi kendala di sistem kami. Coba lagi beberapa saat lagi.';

const MESSAGES: Record<string, string> = {
  // Sengaja tidak menyebut mana yang salah, agar orang lain tidak bisa menebak email terdaftar.
  invalid_credentials: 'Email atau password salah.',
  email_not_confirmed: 'Email belum diverifikasi. Buka tautan yang kami kirim ke email kamu.',
  over_email_send_rate_limit: 'Terlalu banyak permintaan email. Tunggu beberapa menit, lalu coba lagi.',
  over_request_rate_limit: 'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.',
  weak_password: 'Password terlalu mudah ditebak. Gunakan kombinasi lain.',
  same_password: 'Password baru harus berbeda dari password lama.',
  email_address_invalid: 'Alamat email ini tidak dapat digunakan.',
  // Hanya dikirim Supabase bila verifikasi email dimatikan (dev). Di production keberadaan email tetap dirahasiakan.
  user_already_exists: 'Email ini sudah terdaftar. Masuk dengan akun itu, atau pakai "Lupa password?" di halaman masuk.',
  signup_disabled: 'Pendaftaran sedang ditutup sementara.',
};

export type AuthFailure = Failure;

/** Gangguan sementara (jaringan atau server); sesi tidak boleh dianggap berakhir. */
export const isTemporary = (error: unknown) => isAuthRetryableFetchError(error);

/** Mengubah error teknis menjadi pesan aman. Detail asli tidak ditampilkan dan tidak dicatat ke console. */
export function toAuthFailure(error: unknown): AuthFailure {
  if (isAuthRetryableFetchError(error)) {
    // Status 0 berarti permintaan tidak sampai. Selain itu server menjawab, tetapi gagal memprosesnya.
    if (error.status === 0) return { code: 'offline', message: OFFLINE_MESSAGE };
    return { code: error.message.startsWith('Database error') ? 'rejected_by_database' : 'server_error', message: GENERIC };
  }
  const code = (isAuthError(error) && error.code) || 'unknown';
  return { code, message: MESSAGES[code] ?? GENERIC };
}
