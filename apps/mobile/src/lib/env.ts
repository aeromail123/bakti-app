// Expo hanya menyisipkan EXPO_PUBLIC_* bila ditulis lengkap seperti di bawah (bukan process.env[nama]).
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(
    'Konfigurasi Supabase belum lengkap. Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (lihat .env.example), lalu jalankan ulang.',
  );
}

export const env = {
  supabaseUrl: url,
  supabasePublishableKey: publishableKey,
  /** Halaman contoh komponen; hanya dinyalakan di lingkungan pratinjau, tidak di production. */
  /** Menampilkan doa yang belum diperiksa guru, dengan tanda. Memakai penanda pratinjau yang sama. */
  showUnreviewed: process.env.EXPO_PUBLIC_SHOW_DESIGN_SYSTEM === '1',
  showDesignSystem: process.env.EXPO_PUBLIC_SHOW_DESIGN_SYSTEM === '1',
};
