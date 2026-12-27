import { useCallback } from 'react';

import { useAccount } from '@/features/account/hooks/use-account';
import { useAsync } from '@/lib/use-async';

import { fetchDevotions } from './devotion-service';

export function useDevotions() {
  const staff = useAccount().summary.permissions.some((permission) => permission.startsWith('content.'));
  return useAsync(useCallback(() => fetchDevotions(staff), [staff]));
}
