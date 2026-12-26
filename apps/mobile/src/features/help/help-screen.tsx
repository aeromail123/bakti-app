import { ArticleSection } from '@/components/ui/article-section';
import { Screen } from '@/components/ui/screen';

const SECTIONS = [
  {
    title: 'Siapa yang bisa membaca jurnalku?',
    paragraphs: ['Hanya kamu, lewat akunmu. Orang tua, pengelola, dan pengguna lain tidak bisa membukanya di aplikasi.'],
  },
  {
    title: 'Mengapa materi belajar masih sedikit?',
    paragraphs: ['Setiap materi harus mencantumkan rujukan dan ditinjau orang lain sebelum terbit. Kami memilih menunggu daripada menampilkan isi yang belum diperiksa.'],
  },
  {
    title: 'Jadwal shalat berbeda dengan masjid di daerahku',
    paragraphs: [
      'Periksa dulu apakah kabupaten atau kota dan metode perhitungannya sudah sesuai di Tools Ibadah. Aplikasi lain bisa memakai metode berbeda, sehingga selisih beberapa menit itu wajar. Utamakan jadwal masjid setempat.',
    ],
  },
  {
    title: 'Tanggal Hijriah berbeda sehari',
    paragraphs: [
      'Kalender mengikuti Kemenag RI. Awal Ramadan, Syawal, dan Zulhijah bisa bergeser setelah sidang isbat, dan sebagian ormas memakai kriteria berbeda. Tanggal Hijriah juga berganti saat Maghrib, sedangkan kalender ini menampilkannya per hari Masehi.',
    ],
  },
  {
    title: 'Kompas kiblat tidak bergerak',
    paragraphs: ['Laptop dan sebagian tablet tidak punya sensor kompas. Buka di HP. Di iPhone, tekan "Aktifkan kompas" lalu izinkan akses gerak.'],
  },
  {
    title: 'Izin lokasi terlanjur ditolak',
    paragraphs: ['Buka pengaturan situs di browser, izinkan Lokasi, lalu muat ulang halaman. Kamu juga bisa memilih kabupaten atau kota sendiri di Tools Ibadah, bagian Lokasi.'],
  },
  {
    title: 'Bagaimana membuat akun untuk anak?',
    paragraphs: ['Anak di bawah 13 tahun tidak memiliki akun; profilnya dikelola orang tua di menu Keluarga. Akun remaja 13 sampai 17 tahun hanya bisa dibuat lewat undangan orang tua.'],
  },
  {
    title: 'Lupa password atau ingin menghapus akun',
    paragraphs: ['Lupa password: pilih "Lupa password?" di halaman masuk. Hapus akun: buka Profil lalu "Hapus akun". Data yang dihapus tidak bisa dikembalikan.'],
  },
];

export function HelpScreen() {
  return (
    <Screen title="Bantuan" subtitle="Jawaban untuk pertanyaan yang sering muncul." back="/profile" width="reading">
      {SECTIONS.map((section) => (
        <ArticleSection key={section.title} {...section} />
      ))}
    </Screen>
  );
}
