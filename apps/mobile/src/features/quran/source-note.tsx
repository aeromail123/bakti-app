import { Linking } from 'react-native';

import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { colors, spacing } from '@/constants/theme';

/** Sumber wajib disebut dan ditautkan menurut ketentuan Tanzil dan AlQuran.cloud. */
export function QuranSourceNote({ audio = false }: { audio?: boolean }) {
  const link = (label: string, url: string) => (
    <Text variant="helper" role="link" onPress={() => void Linking.openURL(url)} style={{ color: colors.primaryDark, textDecorationLine: 'underline' }}>
      {label}
    </Text>
  );
  return (
    <Card style={{ gap: spacing.sm, padding: spacing.xl }}>
      <Text variant="label">Sumber</Text>
      {audio ? (
        <Text variant="helper">Rekaman diputar langsung dari {link('AlQuran.cloud', 'https://alquran.cloud')}. Hak rekaman milik masing-masing qari.</Text>
      ) : (
        <>
          <Text variant="helper">
            Teks Arab: {link('Tanzil Project', 'https://tanzil.net')}, Uthmani 1.1, mengikuti Mushaf Madinah. Bentuk dan letak sebagian tanda waqafnya berbeda dari Mushaf Standar Indonesia.
          </Text>
          <Text variant="helper">Terjemahan: Kementerian Agama RI, lewat {link('AlQuran.cloud', 'https://alquran.cloud')}. Butuh koneksi internet.</Text>
        </>
      )}
      <Text variant="helper">Pratinjau tertutup: belum ditashih LPMQ dan belum untuk umum.</Text>
    </Card>
  );
}
