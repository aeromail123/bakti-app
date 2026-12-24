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

/** Panel pengelola punya menunya sendiri; yang tampil mengikuti izin. */
const ADMIN_NAV: readonly (NavItem & { permission?: string })[] = [
  { href: '/admin', label: 'Materi dan pengaturan', short: 'Panel', icon: 'settings' },
  { href: '/admin/users', label: 'Pengguna', short: 'Pengguna', icon: 'users', permission: 'users.read' },
  { href: '/admin/analytics', label: 'Analitik', short: 'Analitik', icon: 'bar-chart-2', permission: 'analytics.read' },
  { href: '/admin/audit', label: 'Audit log', short: 'Audit', icon: 'list', permission: 'audit.read' },
  { href: '/dashboard', label: 'Kembali ke aplikasi', short: 'Aplikasi', icon: 'log-out' },
];
export const adminNav = (permissions: string[]): NavItem[] => ADMIN_NAV.filter(({ permission }) => !permission || permissions.includes(permission));

/** Hanya menu yang paling cocok yang menyala: /admin/users tidak ikut menyalakan /admin. */
export function isActive(pathname: string, href: string) {
  const matches = (path: string) => pathname === path || pathname.startsWith(`${path}/`);
  return matches(href) && !ADMIN_NAV.some((item) => item.href.length > href.length && item.href.startsWith(`${href}/`) && matches(item.href));
}
