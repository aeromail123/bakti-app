import type { Href } from 'expo-router';

import type { IconName } from '@/components/ui/icon-badge';

export type NavItem = { href: Href & string; label: string; /** Label pendek untuk ruang sempit. */ short: string; icon: IconName };

const home: NavItem = { href: '/dashboard', label: 'Beranda', short: 'Beranda', icon: 'home' };
const learn: NavItem = { href: '/learn', label: 'Belajar', short: 'Belajar', icon: 'book-open' };
const activities: NavItem = { href: '/activities', label: 'Aktivitas', short: 'Aktivitas', icon: 'check-square' };
const profile: NavItem = { href: '/profile', label: 'Profil', short: 'Profil', icon: 'user' };

export const ADULT_NAV: readonly NavItem[] = [
  home,
  learn,
  activities,
  { href: '/growth', label: 'Pengembangan Diri', short: 'Diri', icon: 'trending-up' },
  profile,
];
export const TEEN_NAV: readonly NavItem[] = [home, learn, activities, { href: '/family', label: 'Keluarga', short: 'Keluarga', icon: 'heart' }, profile];

export const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);
