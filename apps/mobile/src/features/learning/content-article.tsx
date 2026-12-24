import * as Linking from 'expo-linking';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { formatDateLong } from '@/lib/date';
import type { LearningContent } from '@/types/database';

import { describe } from './learning-service';

/** Isi materi. Paragraf dipisah baris kosong; baris yang diawali "## " menjadi subjudul. */
export function ContentArticle({ content }: { content: LearningContent }) {
  const blocks = content.body.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  const mediaUrl = content.media_url;
  return (
    <Card style={styles.card}>
      <Text variant="title">{content.title}</Text>
      <Text variant="helper">{describe(content)}</Text>
      {content.summary !== '' && <Text style={styles.summary}>{content.summary}</Text>}
      {mediaUrl && (
        <Button title={content.content_type === 'audio' ? 'Dengarkan' : 'Tonton video'} onPress={() => void Linking.openURL(mediaUrl)} />
      )}
      {blocks.map((block, index) =>
        block.startsWith('## ') ? (
          <Text key={index} variant="subheading">
            {block.slice(3)}
          </Text>
        ) : (
          <Text key={index} style={styles.paragraph}>
            {block}
          </Text>
        ),
      )}
      {content.sources.length > 0 && (
        <View style={styles.sources}>
          <Text variant="subheading">Rujukan</Text>
          {content.sources.map((source, index) => (
            <Text key={index} variant="helper">
              {index + 1}. {source}
            </Text>
          ))}
        </View>
      )}
      {content.reviewed_at && (
        <Text variant="caption">Sudah ditinjau pada {formatDateLong(content.reviewed_at.slice(0, 10))}. Materi ini bersifat edukasi, bukan fatwa.</Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.lg, padding: spacing.xl },
  summary: { fontStyle: 'italic' },
  paragraph: { lineHeight: 28 },
  sources: { gap: spacing.xs },
});
