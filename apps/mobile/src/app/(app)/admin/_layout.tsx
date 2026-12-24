import { Redirect, Slot } from 'expo-router';

import { useAccount } from '@/features/account/hooks/use-account';

/** Menyembunyikan panel dari pengguna biasa. Datanya sendiri dijaga RLS di database. */
export default function Layout() {
  const { permissions } = useAccount().summary;
  return permissions.length ? <Slot /> : <Redirect href="/dashboard" />;
}
