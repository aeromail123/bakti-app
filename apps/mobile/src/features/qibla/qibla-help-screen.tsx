import { ArticleSection } from '@/components/ui/article-section';
import { Screen } from '@/components/ui/screen';

const SECTIONS = [
  {
    title: 'Cara memakai kompas',
    paragraphs: [
      'Letakkan HP mendatar di telapak tangan. Putar badanmu perlahan sampai jarum hijau menunjuk lurus ke atas dan muncul tulisan "Kamu menghadap kiblat".',
      'Di iPhone, tekan "Aktifkan kompas" lalu izinkan akses gerak.',
    ],
  },
  {
    title: 'Bila perangkat tidak punya kompas',
    paragraphs: [
      'Laptop dan sebagian tablet tidak punya sensor kompas. Angka derajatnya tetap benar: pakai bersama kompas lain, dihitung dari utara searah jarum jam.',
      'Dari sebagian besar wilayah Indonesia, kiblat berada di antara barat dan barat laut, bukan tepat ke barat.',
    ],
  },
  {
    title: 'Seberapa akurat?',
    paragraphs: [
      'Sudut kiblat dihitung dari lokasimu dengan jalur terpendek di permukaan bumi, lalu bacaan kompas dikoreksi dari utara magnet ke utara sejati.',
      'Bagian yang paling mungkin meleset adalah sensor HP. Logam, magnet, mobil, dan casing bermagnet bisa menggesernya belasan derajat atau lebih.',
      'Status akurasi hanya tampil bila HP melaporkannya. Banyak browser di Android tidak melaporkannya.',
    ],
  },
  {
    title: 'Bila ragu',
    paragraphs: ['Cocokkan dengan arah saf masjid terdekat. Untuk membangun mushala atau masjid, mintalah pengukuran dari Kantor Kementerian Agama setempat.'],
  },
];

export function QiblaHelpScreen() {
  return (
    <Screen title="Panduan Kiblat" back="/tools/qibla" width="reading">
      {SECTIONS.map((section) => (
        <ArticleSection key={section.title} {...section} />
      ))}
    </Screen>
  );
}
