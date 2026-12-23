import { Redirect } from 'expo-router';

import { useAuth } from '@/features/auth/hooks/use-auth';

export default function Index() {
  const { status } = useAuth();
  return <Redirect href={status === 'signedIn' ? '/dashboard' : '/login'} />;
}
