import { useRouter } from 'expo-router';

import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';

import { COMING_SOON } from './modules';

/** Memberi tahu dengan jujur bahwa modul belum tersedia. */
export function ComingSoonScreen({ module }: { module: keyof typeof COMING_SOON }) {
  const router = useRouter();
  const { title, icon, detail } = COMING_SOON[module];
  return (
    <Screen title={title} width="reading">
      <Card>
        <StateView
          icon={icon}
          title="Halaman ini sedang dibangun"
          message={detail}
          action={{ label: 'Kembali ke Beranda', onPress: () => router.navigate('/dashboard') }}
        />
      </Card>
    </Screen>
  );
}
