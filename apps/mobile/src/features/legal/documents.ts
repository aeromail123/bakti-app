import { APP_NAME } from '@/constants/brand';
import { PRIVACY_VERSION, TERMS_VERSION } from '@/constants/legal';

export type LegalDocument = { title: string; version: string; paragraphs: string[] };

/**
 * DRAF. Sebelum aplikasi dibuka untuk umum, isi harus dilengkapi (identitas dan kontak pengelola,
 * masa simpan data, tata cara penghapusan akun) dan ditinjau ahli hukum, lalu versinya dinaikkan.
 */
export const TERMS: LegalDocument = {
  title: 'Syarat & Ketentuan',
  version: TERMS_VERSION,
  paragraphs: [
    `${APP_NAME} membantu keluarga Muslim mendampingi anak membangun adab dan kebiasaan berbakti kepada orang tua.`,
    `Akun didaftarkan dan dikelola oleh orang tua atau wali. Orang tua bertanggung jawab menjaga kerahasiaan password dan mendampingi anak saat menggunakan ${APP_NAME}.`,
    `${APP_NAME} tidak boleh digunakan untuk mempermalukan, mengancam, atau memaksa anak.`,
  ],
};

export const PRIVACY: LegalDocument = {
  title: 'Kebijakan Privasi',
  version: PRIVACY_VERSION,
  paragraphs: [
    'Saat pendaftaran, kami menyimpan nama lengkap, email, dan nomor handphone orang tua, serta versi dan waktu persetujuan dokumen ini.',
    'Data digunakan untuk membuat akun, memverifikasi email, dan memulihkan akses. Password dikelola oleh layanan autentikasi Supabase dalam bentuk teracak (hash), sehingga tidak dapat kami baca.',
    'Kami tidak meminta data pribadi anak saat pendaftaran. Data anak yang diperlukan nanti hanya dapat ditambahkan oleh orang tua.',
    'Data disimpan di server Supabase di Singapura.',
  ],
};
