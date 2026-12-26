import { Redirect } from 'expo-router';

import { useAuth } from '@/features/auth/hooks/use-auth';
import { welcomeStore } from '@/features/welcome/welcome-store';

export default function Index() {
  const { status } = useAuth();
  const welcomed = welcomeStore.use();
  if (status === 'signedIn') return <Redirect href="/dashboard" />;
  if (!welcomed.ready) return null;
  return <Redirect href={welcomed.value ? '/login' : '/welcome'} />;
}
