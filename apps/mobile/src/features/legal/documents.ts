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
    `${APP_NAME} membantu keluarga Muslim mempelajari dan membiasakan akhlak, adab, dan bakti kepada orang tua.`,
    'Pendaftaran mandiri hanya untuk usia 18 tahun ke atas. Akun remaja nantinya dibuat bersama dan dengan persetujuan orang tua atau wali.',
    'Kamu bertanggung jawab menjaga kerahasiaan password dan mengisi data dengan benar.',
    `${APP_NAME} tidak boleh digunakan untuk mempermalukan, mengancam, atau memaksa siapa pun, terutama anak.`,
    'Kamu dapat menghapus akun kapan saja lewat menu Profil.',
  ],
};

export const PRIVACY: LegalDocument = {
  title: 'Kebijakan Privasi',
  version: PRIVACY_VERSION,
  paragraphs: [
    'Kami menyimpan nama lengkap, email, tanggal lahir, dan minat yang kamu pilih, serta versi dan waktu persetujuan dokumen ini. Nomor handphone hanya disimpan bila kamu mengisinya.',
    'Tanggal lahir dipakai untuk memastikan batas usia dan menyesuaikan isi. Data lain dipakai untuk membuat akun, memverifikasi email, dan memulihkan akses.',
    'Password dikelola layanan autentikasi Supabase dalam bentuk teracak (hash), sehingga tidak dapat kami baca.',
    'Kami tidak meminta data pribadi anak saat pendaftaran. Data anak yang diperlukan nanti hanya dapat ditambahkan oleh orang tua.',
    'Saat akun dihapus, profil, persetujuan, dan data login ikut terhapus. Yang tersisa hanya catatan keamanan berisi kode akun dan waktu penghapusan, tanpa nama atau email.',
    'Data disimpan di server Supabase di Singapura.',
  ],
};
