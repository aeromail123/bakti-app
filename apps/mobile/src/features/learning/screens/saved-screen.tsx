import { useCallback, useState } from 'react';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { useAsync } from '@/lib/use-async';

import { ContentList } from '../content-list';
import { fetchSaved } from '../learning-service';

const TABS = [
  { value: 'bookmark', label: 'Tersimpan' },
  { value: 'history', label: 'Riwayat' },
] as const;

export function SavedScreen() {
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('bookmark');
  return (
    <Screen title="Materi Saya" back="/learn" width="reading">
      <ChipTabs label="Daftar materi" options={TABS} value={tab} onChange={setTab} />
      <SavedList key={tab} kind={tab} />
    </Screen>
  );
}

function SavedList({ kind }: { kind: 'bookmark' | 'history' }) {
  const state = useAsync(useCallback(() => fetchSaved(kind), [kind]));
  return (
    <Card>
      <AsyncView state={state}>
        {(items) =>
          items.length ? (
            <ContentList contents={items} />
          ) : kind === 'bookmark' ? (
            <StateView icon="bookmark" title="Belum ada yang disimpan" message="Tekan Simpan pada materi yang ingin kamu baca lagi." />
          ) : (
            <StateView icon="clock" title="Belum ada riwayat" message="Materi yang kamu buka akan muncul di sini." />
          )
        }
      </AsyncView>
    </Card>
  );
}
