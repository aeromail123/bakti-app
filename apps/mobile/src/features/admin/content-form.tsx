import { StyleSheet, View } from 'react-native';

import { AgeGroupField } from '@/components/ui/age-group-field';
import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { Notice } from '@/components/ui/notice';
import { Stepper } from '@/components/ui/stepper';
import { Text } from '@/components/ui/text';
import { TextArea } from '@/components/ui/text-area';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useForm } from '@/features/auth/hooks/use-form';
import type { Errors } from '@/features/auth/validations/auth';
import { COLLECTIONS, CONTENT_TYPES, DIFFICULTIES, fetchCategories } from '@/features/learning/learning-service';
import { useAsync } from '@/lib/use-async';
import type { ContentFields } from '@/types/database';

import { saveContent } from './admin-service';

type Values = Omit<ContentFields, 'sources' | 'media_url'> & { sources: string; media_url: string };

const EMPTY: ContentFields = {
  category_key: 'akhlak',
  content_type: 'article',
  title: '',
  summary: '',
  body: '',
  media_url: null,
  difficulty: 'dasar',
  age_groups: ['teen', 'adult'],
  duration_minutes: 5,
  sources: [],
};
const SHELVES = [...COLLECTIONS, { value: 'parenting', label: 'Parenting' }] as const;

const toLines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean);

function validate(values: Values): Errors<Values> {
  const errors: Errors<Values> = {};
  if (values.title.trim().length < 3) errors.title = 'Judul minimal 3 huruf.';
  if (values.media_url.trim() && !/^https:\/\/\S+$/.test(values.media_url.trim())) errors.media_url = 'Tautan harus diawali https://';
  if (!values.age_groups.length) errors.age_groups = 'Pilih minimal satu kelompok usia.';
  if (toLines(values.sources).length > 30) errors.sources = 'Maksimal 30 rujukan.';
  return errors;
}

/** Menulis atau mengubah draf. Kelengkapan isi baru diwajibkan saat diajukan. */
export function ContentForm({ id, initial = EMPTY, onSaved }: { id: string | null; initial?: ContentFields; onSaved: (id: string) => void }) {
  const categories = useAsync(fetchCategories);
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<Values>(
    {
      category_key: initial.category_key,
      content_type: initial.content_type,
      title: initial.title,
      summary: initial.summary,
      body: initial.body,
      media_url: initial.media_url ?? '',
      difficulty: initial.difficulty,
      age_groups: initial.age_groups,
      duration_minutes: initial.duration_minutes,
      sources: initial.sources.join('\n'),
    },
    validate,
    async (v) => {
      const result = await saveContent(id, {
        ...v,
        title: v.title.trim(),
        summary: v.summary.trim(),
        media_url: v.media_url.trim() || null,
        sources: toLines(v.sources),
      });
      if ('code' in result) return result;
      onSaved(result.id);
      return null;
    },
  );

  return (
    <Card style={styles.form}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField label="Judul" icon="type" value={values.title} onChangeText={(text) => set('title', text)} error={errors.title} maxLength={150} />
      <View style={styles.group}>
        <Text variant="label">Rak dan kategori</Text>
        <AsyncView state={categories}>
          {(items) => {
            const collection = items.find(({ key }) => key === values.category_key)?.collection ?? 'learning';
            return (
              <>
                <ChipTabs
                  label="Rak"
                  options={SHELVES}
                  value={collection}
                  onChange={(next) => set('category_key', items.find((item) => item.collection === next)?.key ?? values.category_key)}
                />
                <ChipTabs
                  label="Kategori"
                  options={items.filter((item) => item.collection === collection).map(({ key, name }) => ({ value: key, label: name }))}
                  value={values.category_key}
                  onChange={(key) => set('category_key', key)}
                />
              </>
            );
          }}
        </AsyncView>
      </View>
      <View style={styles.group}>
        <Text variant="label">Jenis</Text>
        <ChipTabs label="Jenis materi" options={CONTENT_TYPES} value={values.content_type} onChange={(type) => set('content_type', type)} />
      </View>
      {values.content_type !== 'article' && (
        <TextField
          label="Tautan media"
          icon="link"
          value={values.media_url}
          onChangeText={(text) => set('media_url', text)}
          error={errors.media_url}
          hint="Tautan video atau audio yang diawali https://"
          keyboardType="url"
          autoCapitalize="none"
        />
      )}
      <TextArea label="Ringkasan" value={values.summary} onChangeText={(text) => set('summary', text)} maxLength={300} rows={2} hint="Maksimal 300 huruf." />
      <TextArea
        label="Isi materi"
        value={values.body}
        onChangeText={(text) => set('body', text)}
        maxLength={50000}
        rows={12}
        hint="Pisahkan paragraf dengan satu baris kosong. Awali baris dengan ## untuk subjudul."
      />
      <TextArea
        label="Rujukan"
        value={values.sources}
        onChangeText={(text) => set('sources', text)}
        error={errors.sources}
        rows={4}
        hint="Satu rujukan per baris: surah dan ayat, hadis beserta statusnya, atau kitab dan halamannya."
      />
      <View style={styles.group}>
        <Text variant="label">Tingkat</Text>
        <ChipTabs label="Tingkat" options={DIFFICULTIES} value={values.difficulty} onChange={(value) => set('difficulty', value)} />
      </View>
      <View style={styles.group}>
        <Text variant="label">Lama belajar</Text>
        <Stepper label="lama belajar" value={values.duration_minutes} min={1} max={180} onChange={(n) => set('duration_minutes', n)} format={(n) => `${n} menit`} />
      </View>
      <AgeGroupField value={values.age_groups} onChange={(value) => set('age_groups', value)} error={errors.age_groups} />
      <Button title="Simpan draf" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.lg, padding: spacing.xl }, group: { gap: spacing.sm } });
