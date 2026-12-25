import { StyleSheet } from 'react-native';

import { spacing } from '@/constants/theme';

import { Card } from './card';
import { Text } from './text';

/** Kartu berisi satu judul dan penjelasannya. */
export function ArticleSection({ title, paragraphs }: { title: string; paragraphs: readonly string[] }) {
  return (
    <Card style={styles.card}>
      <Text variant="subheading">{title}</Text>
      {paragraphs.map((paragraph) => (
        <Text key={paragraph}>{paragraph}</Text>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.sm } });
