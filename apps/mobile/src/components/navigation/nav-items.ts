import type { Href } from 'expo-router';

import type { IconName } from '@/components/ui/icon-badge';

export type NavItem = { href: Href & string; /** Alamat lain yang termasuk menu ini. */ also?: readonly string[]; label: string; /** Label pendek untuk ruang sempit. */ short: string; icon: IconName };

const home: NavItem = { href: '/dashboard', label: 'Beranda', short: 'Beranda', icon: 'home' };
const learn: NavItem = { href: '/learn', label: 'Belajar', short: 'Belajar', icon: 'book-open' };
const growth: NavItem = { href: '/growth', also: ['/activities'], label: 'Pengembangan Diri', short: 'Growth', icon: 'trending-up' };
const tools: NavItem = { href: '/tools', label: 'Tools Ibadah', short: 'Tools', icon: 'grid' };
const family: NavItem = { href: '/family', label: 'Keluarga', short: 'Keluarga', icon: 'heart' };
const profile: NavItem = { href: '/profile', label: 'Profil', short: 'Profil', icon: 'user' };

/** Lima menu utama di HP. Keluarga dibuka dari Beranda dan Profil. */
export const MAIN_NAV: readonly NavItem[] = [home, learn, growth, tools, profile];
/** Menu samping di tablet dan laptop punya ruang untuk Keluarga. */
export const WIDE_NAV: readonly NavItem[] = [home, learn, growth, tools, family, profile];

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
export function isActive(pathname: string, { href, also = [] }: NavItem) {
  const matches = (path: string) => pathname === path || pathname.startsWith(`${path}/`);
  return [href, ...also].some(matches) && !ADMIN_NAV.some((item) => item.href.length > href.length && item.href.startsWith(`${href}/`) && matches(item.href));
}
