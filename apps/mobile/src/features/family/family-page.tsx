import type { Href } from 'expo-router';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';

import { AsyncView } from '@/components/ui/async-view';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { useAsync } from '@/lib/use-async';
import type { Family } from '@/types/database';

import { fetchFamily } from './family-service';

type Props = {
  title: string;
  subtitle?: string;
  back?: Href & string;
  width?: 'form' | 'reading';
  parentOnly?: boolean;
  children: (family: Family, reload: () => Promise<void>) => ReactNode;
};

/** Halaman yang butuh data keluarga. Hak akses sebenarnya dijaga database. */
export function FamilyPage({ title, subtitle, back = '/family', width = 'reading', parentOnly = false, children }: Props) {
  const router = useRouter();
  const state = useAsync(fetchFamily);
  return (
    <Screen title={title} subtitle={subtitle} back={back} width={width}>
      <AsyncView state={state}>
        {({ family }) =>
          family && (family.is_parent || !parentOnly) ? (
            children(family, state.reload)
          ) : (
            <StateView
              icon="lock"
              title="Halaman ini belum tersedia untukmu"
              message={family ? 'Hanya orang tua yang bisa membukanya.' : 'Mulai dari halaman Keluarga lebih dulu.'}
              action={{ label: 'Ke halaman Keluarga', onPress: () => router.replace('/family') }}
            />
          )
        }
      </AsyncView>
    </Screen>
  );
}
