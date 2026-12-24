import type { IconName } from '@/components/ui/icon-badge';

/** Modul yang belum dibangun. Hapus entri setelah halamannya benar-benar berfungsi. */
export const COMING_SOON = {
  '/learn': {
    title: 'Belajar',
    icon: 'book-open',
    summary: 'Materi Islam yang ditinjau guru',
    detail: 'Materi akan terbit setelah ditinjau oleh guru agama, lengkap dengan sumber rujukannya.',
  },
  '/activities': {
    title: 'Aktivitas',
    icon: 'check-square',
    summary: 'Kebiasaan baik dan jurnal pribadi',
    detail: 'Di sini kamu akan mencatat kebiasaan baik dan menulis jurnal refleksi yang hanya bisa dibaca olehmu.',
  },
  '/growth': {
    title: 'Pengembangan Diri',
    icon: 'trending-up',
    summary: 'Target pribadi dan evaluasi',
    detail: 'Di sini kamu akan menyusun target pribadi serta meninjaunya setiap pekan dan bulan.',
  },
} as const satisfies Record<string, { title: string; icon: IconName; summary: string; detail: string }>;
