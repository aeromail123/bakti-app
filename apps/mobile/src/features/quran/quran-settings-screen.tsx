import { StyleSheet } from 'react-native';

import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Screen } from '@/components/ui/screen';
import { Stepper } from '@/components/ui/stepper';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { useAsync } from '@/lib/use-async';

import { ArabicText, useArabicFont } from './arabic-text';
import { FONT_SIZES, setQuranSettings, TRANSLATION_SIZES, translationStyle, useQuranSettings } from './quran-settings-store';
import { loadSurahText } from './text';

const loadSample = () => loadSurahText(1);

export function QuranSettingsScreen() {
  useArabicFont();
  const settings = useQuranSettings();
  const sample = useAsync(loadSample).data?.ayat[0];
  const translationStep = TRANSLATION_SIZES.findIndex((size) => size === settings.translationSize) + 1;
  const step = FONT_SIZES.findIndex((size) => size === settings.fontSize) + 1;
  return (
    <Screen title="Pengaturan Bacaan" subtitle="Disimpan di perangkat ini." back="/tools/quran" width="form">
      <Card style={styles.card}>
        <Text variant="label">Ukuran teks Arab</Text>
        <Stepper
          label="ukuran teks Arab"
          value={step}
          min={1}
          max={FONT_SIZES.length}
          onChange={(next) => setQuranSettings({ ...settings, fontSize: FONT_SIZES[next - 1] ?? settings.fontSize })}
        />
        {sample && (
          <ArabicText size={settings.fontSize} center>
            {sample}
          </ArabicText>
        )}
      </Card>
      <Card style={styles.card}>
        <Checkbox label="Tampilkan terjemahan" checked={settings.showTranslation} onChange={(showTranslation) => setQuranSettings({ ...settings, showTranslation })}>
          Tampilkan terjemahan bahasa Indonesia
        </Checkbox>
        {settings.showTranslation && (
          <>
            <Text variant="label">Ukuran teks terjemahan</Text>
            <Stepper
              label="ukuran teks terjemahan"
              value={translationStep}
              min={1}
              max={TRANSLATION_SIZES.length}
              onChange={(next) => setQuranSettings({ ...settings, translationSize: TRANSLATION_SIZES[next - 1] ?? settings.translationSize })}
            />
            <Text style={translationStyle(settings.translationSize)}>Contoh ukuran teks terjemahan bahasa Indonesia.</Text>
          </>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.lg, padding: spacing.xl } });
