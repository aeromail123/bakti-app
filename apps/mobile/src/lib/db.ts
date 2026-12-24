import type { PostgrestError } from '@supabase/supabase-js';

export type Failure = { code: string; message: string };
export const OFFLINE_MESSAGE = 'Tidak dapat terhubung. Periksa koneksi internet, lalu coba lagi.';

type Response<T> = { data: T; error: PostgrestError | null; status: number };

/** Untuk membaca: melempar error agar ditangani useAsync. */
export function unwrap<T>({ data, error }: Response<T>): NonNullable<T> {
  if (error || data === null || data === undefined) throw error ?? new Error('Data tidak ditemukan');
  return data;
}

/** Untuk menulis: null bila berhasil, atau pesan yang aman ditampilkan. */
export function writeFailure({ error, status }: Pick<Response<unknown>, 'error' | 'status'>, messages: Record<string, string> = {}): Failure | null {
  if (!error) return null;
  if (status === 0) return { code: 'offline', message: OFFLINE_MESSAGE };
  return { code: error.message, message: messages[error.message] ?? 'Belum berhasil disimpan. Coba lagi beberapa saat lagi.' };
}
