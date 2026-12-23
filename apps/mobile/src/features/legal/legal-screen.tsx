import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { colors, spacing } from '@/constants/theme';

import type { LegalDocument } from './documents';

export function LegalScreen({ document }: { document: LegalDocument }) {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="title">{document.title}</Text>
        <Text variant="helper">Versi {document.version}</Text>
        <Notice tone="error">Dokumen ini masih draf dan belum ditinjau ahli hukum.</Notice>
        {document.paragraphs.map((paragraph) => (
          <Text key={paragraph}>{paragraph}</Text>
        ))}
        <Button
          variant="secondary"
          title="Kembali"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { width: '100%', maxWidth: 680, alignSelf: 'center', padding: spacing.xl, gap: spacing.lg },
});
