import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';

import { DevotionList, DevotionSources } from './devotion-parts';
import type { Devotions } from './devotion-service';
import { searchDevotions } from './rules';
import { useDevotions } from './use-devotions';

export function DevotionsScreen() {
  const state = useDevotions();
  return (
    <Screen title="Doa & Dzikir" subtitle="Tekan bacaan untuk melihat arti dan rujukannya." back="/tools" width="reading">
      <AsyncView state={state}>{(data) => <Library {...data} />}</AsyncView>
    </Screen>
  );
}

function Library({ categories, favorites }: Devotions) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  if (!categories.length) {
    return (
      <Card>
        <StateView icon="book-open" title="Sedang diperiksa guru" message="Doa dan dzikir akan muncul di sini setelah selesai diperiksa." />
      </Card>
    );
  }
  const found = searchDevotions([...new Map(categories.flatMap(({ items }) => items).map((item) => [item.id, item])).values()], query);
  const group = (kind: 'dua' | 'dhikr', title: string, icon: 'book-open' | 'sunrise') => {
    const items = categories.filter((category) => category.kind === kind);
    if (!items.length) return null;
    return (
      <Card>
        <Text variant="subheading">{title}</Text>
        {items.map(({ key, name, items: { length } }) => (
          <ListRow key={key} link icon={key === 'orang-tua' ? 'heart' : icon} title={name} description={`${length} bacaan`} onPress={() => router.navigate(`/tools/doa/kategori/${key}`)} />
        ))}
      </Card>
    );
  };
  return (
    <>
      <TextField label="Cari doa atau dzikir" icon="search" value={query} onChangeText={setQuery} hint="Judul, bacaan latin, atau arti" maxLength={60} />
      {query.trim() ? (
        <Card style={styles.list}>
          {found.length ? <DevotionList items={found} /> : <StateView icon="search" title="Tidak ditemukan" message="Coba kata lain, misalnya makan, tidur, atau ampunan." />}
        </Card>
      ) : (
        <>
          {favorites.length > 0 && (
            <Card>
              <Text variant="subheading">Favoritku</Text>
              <DevotionList items={favorites} />
            </Card>
          )}
          {group('dua', 'Doa', 'book-open')}
          {group('dhikr', 'Dzikir', 'sunrise')}
        </>
      )}
      <DevotionSources />
    </>
  );
}

export function DevotionCategoryScreen() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const state = useDevotions();
  const category = state.data?.categories.find((item) => item.key === key);
  return (
    <Screen title={category?.name ?? 'Doa & Dzikir'} back="/tools/doa" width="reading">
      <AsyncView state={state}>
        {() => (
          <Card style={styles.list}>
            {category ? <DevotionList items={category.items} /> : <StateView icon="search" title="Kategori tidak ditemukan" message="Kembali dan pilih kategori lain." />}
          </Card>
        )}
      </AsyncView>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: spacing.xs } });
