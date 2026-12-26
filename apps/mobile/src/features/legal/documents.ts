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
    'Pendaftaran mandiri hanya untuk usia 18 tahun ke atas. Akun remaja 13 sampai 17 tahun hanya dapat dibuat lewat undangan dan persetujuan orang tua atau wali. Anak di bawah 13 tahun tidak memiliki akun; profilnya dikelola orang tua.',
    'Orang tua yang menambahkan anak menyatakan bahwa ia orang tua atau wali yang sah dari anak tersebut, dan dapat mencabut persetujuannya kapan saja lewat menu Keluarga.',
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
    'Kebiasaan, planner, jurnal, target, langkah Journey of Kindness, dan riwayat belajar yang kamu isi disimpan untuk ditampilkan kembali kepadamu. Lewat aplikasi, tidak ada pengguna, orang tua, atau admin lain yang bisa membukanya. Data ini tersimpan di database kami, sehingga secara teknis tetap dapat dijangkau pengelola server; akses itu dibatasi dan tidak dipakai untuk membaca isi jurnal.',
    'Lokasi hanya dipakai bila kamu mengizinkannya atau memilih kota, untuk menghitung waktu shalat dan arah kiblat. Perhitungannya dilakukan di perangkatmu. Lokasi disimpan di perangkat itu dengan ketelitian sekitar 100 m, tidak dikirim ke server kami, dan dapat kamu hapus lewat menu Tools Ibadah.',
    'Riwayat tasbih yang kamu simpan hanya bisa dibuka olehmu lewat aplikasi, sama seperti jurnal.',
    'Password dikelola layanan autentikasi Supabase dalam bentuk teracak (hash), sehingga tidak dapat kami baca.',
    'Data anak yang kami simpan hanya nama, tanggal lahir, dan catatan misi, ditambahkan oleh orang tua. Setiap persetujuan dan pencabutannya kami catat beserta waktunya.',
    'Orang tua dari remaja yang memiliki akun hanya melihat jumlah materi, kuis, misi, kebiasaan, dan badge, itu pun bila remajanya membagikannya. Isi jurnal, target, momen, dan nama kebiasaan tidak pernah ditampilkan.',
    'Kegiatan keluarga terlihat oleh seluruh anggota keluarga. Apresiasi hanya terlihat oleh pengirim dan penerimanya, atau oleh orang tua bila penerimanya anak yang belum punya akun. Bila pengirim memilih menampilkannya di dinding keluarga, seluruh anggota keluarga bisa membacanya sampai pengirim atau penerima menurunkannya.',
    'Saat akun dihapus, profil, persetujuan, dan data login ikut terhapus. Yang tersisa hanya catatan keamanan berisi kode akun dan waktu penghapusan, tanpa nama atau email.',
    'Data disimpan di server Supabase di Singapura.',
  ],
};
