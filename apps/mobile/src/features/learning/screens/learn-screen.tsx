import { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useAsync } from '@/lib/use-async';

import { ContentList } from '../content-list';
import { fetchCategories, fetchContents, PAGE_SIZE } from '../learning-service';

const ALL = 'all';

export function LearnScreen() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [query, setQuery] = useState({ search: '', category: ALL, limit: PAGE_SIZE });
  const categories = useAsync(fetchCategories);
  const contents = useAsync(
    useCallback(() => fetchContents({ ...query, category: query.category === ALL ? null : query.category }), [query]),
  );

  // Menunggu pengguna berhenti mengetik sebelum mencari.
  useEffect(() => {
    const timer = setTimeout(
      () => setQuery((current) => (current.search === text.trim() ? current : { ...current, search: text.trim(), limit: PAGE_SIZE })),
      350,
    );
    return () => clearTimeout(timer);
  }, [text]);

  const filtered = query.search !== '' || query.category !== ALL;
  return (
    <Screen title="Belajar" subtitle="Materi yang terbit sudah ditinjau dan mencantumkan rujukan." width="reading">
      <TextField label="Cari materi" icon="search" value={text} onChangeText={setText} returnKeyType="search" maxLength={80} />
      {categories.data && (
        <ChipTabs
          label="Kategori"
          options={[{ value: ALL, label: 'Semua' }, ...categories.data.map(({ key, name }) => ({ value: key, label: name }))]}
          value={query.category}
          onChange={(category) => setQuery((current) => ({ ...current, category, limit: PAGE_SIZE }))}
        />
      )}
      <Card style={styles.list}>
        <AsyncView state={contents}>
          {(items) => (
            <>
              {items.length === 0 && (
                <StateView
                  icon="book-open"
                  title={filtered ? 'Materi tidak ditemukan' : 'Materi sedang disiapkan'}
                  message={filtered ? 'Coba kata kunci atau kategori lain.' : 'Materi akan muncul di sini setelah selesai ditinjau.'}
                />
              )}
              <ContentList contents={items} />
              {items.length === query.limit && (
                <Button title="Muat lebih banyak" variant="secondary" onPress={() => setQuery((q) => ({ ...q, limit: q.limit + PAGE_SIZE }))} />
              )}
            </>
          )}
        </AsyncView>
      </Card>
      <Card>
        <ListRow link icon="bookmark" title="Tersimpan dan riwayat" onPress={() => router.navigate('/learn/saved')} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: spacing.xs } });
