import type { Href } from 'expo-router';

import type { IconName } from '@/components/ui/icon-badge';

export type NavItem = { href: Href & string; label: string; /** Label pendek untuk ruang sempit. */ short: string; icon: IconName };

/**
 * Navigasi pengalaman dewasa. Semua akun saat ini adalah akun dewasa;
 * susunan untuk remaja ditambahkan bersama data usia (Tahap 2).
 */
export const ADULT_NAV: readonly NavItem[] = [
  { href: '/dashboard', label: 'Beranda', short: 'Beranda', icon: 'home' },
  { href: '/learn', label: 'Belajar', short: 'Belajar', icon: 'book-open' },
  { href: '/activities', label: 'Aktivitas', short: 'Aktivitas', icon: 'check-square' },
  { href: '/growth', label: 'Pengembangan Diri', short: 'Diri', icon: 'trending-up' },
  { href: '/profile', label: 'Profil', short: 'Profil', icon: 'user' },
];

export const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);
