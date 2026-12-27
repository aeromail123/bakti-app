import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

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
import type { Collection, ContentCategory } from '@/types/database';

import { ContentList } from '../content-list';
import { COLLECTIONS, fetchCategories, fetchContents, PAGE_SIZE } from '../learning-service';

const ALL = 'all';

export function LearnScreen() {
  const router = useRouter();
  const [collection, setCollection] = useState<Collection>('learning');
  return (
    <Screen title="Belajar" subtitle="Materi yang terbit sudah ditinjau dan mencantumkan rujukan." width="reading">
      <ChipTabs label="Rak materi" options={COLLECTIONS} value={collection} onChange={setCollection} />
      <ContentBrowser key={collection} collection={collection} />
      <Card>
        <ListRow link icon="map" title="Jalur belajar" description="Belajar berurutan dari dasar" onPress={() => router.navigate('/learn/path')} />
        <ListRow link icon="help-circle" title="Kuis" description="Uji pemahaman dan lihat hasilmu" onPress={() => router.navigate('/learn/quiz')} />
        <ListRow link icon="bookmark" title="Tersimpan dan riwayat" onPress={() => router.navigate('/learn/saved')} />
      </Card>
    </Screen>
  );
}

/** Pencarian, kategori, dan daftar materi untuk satu rak. */
export function ContentBrowser({ collection }: { collection: Collection }) {
  const categories = useAsync(
    useCallback(async () => (await fetchCategories()).filter((category) => category.collection === collection), [collection]),
  );
  return <AsyncView state={categories}>{(items) => <CategoryBrowser categories={items} />}</AsyncView>;
}

function CategoryBrowser({ categories }: { categories: ContentCategory[] }) {
  const [text, setText] = useState('');
  const [query, setQuery] = useState({ search: '', category: ALL, limit: PAGE_SIZE });
  const contents = useAsync(
    useCallback(
      () =>
        fetchContents({
          search: query.search,
          categories: query.category === ALL ? categories.map(({ key }) => key) : [query.category],
          limit: query.limit,
        }),
      [query, categories],
    ),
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
    <>
      <TextField label="Cari materi" icon="search" value={text} onChangeText={setText} returnKeyType="search" maxLength={80} />
      <ChipTabs
        label="Kategori"
        options={[{ value: ALL, label: 'Semua' }, ...categories.map(({ key, name }) => ({ value: key, label: name }))]}
        value={query.category}
        onChange={(category) => setQuery((current) => ({ ...current, category, limit: PAGE_SIZE }))}
      />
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
    </>
  );
}

const styles = StyleSheet.create({ list: { gap: spacing.xs } });
