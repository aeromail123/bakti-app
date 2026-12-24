import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useForm } from '@/features/auth/hooks/use-form';
import { validateEmail } from '@/features/auth/validations/auth';

import { createInvite } from './family-service';

type Props = { childId: string | null; heading: string; explanation: string; consentText?: string; nextStep: string };

/** Membuat kode undangan sekali pakai, untuk akun anak atau orang tua kedua. */
export function InviteForm({ childId, heading, explanation, consentText, nextStep }: Props) {
  const [code, setCode] = useState<string | null>(null);
  const { values, errors, failure, submitting, set, handleSubmit } = useForm(
    { email: '', consent: false },
    ({ email, consent }) => {
      const invalid = validateEmail(email);
      return { ...(invalid ? { email: invalid } : {}), ...(consentText && !consent ? { consent: 'Persetujuanmu diperlukan.' } : {}) };
    },
    async ({ email, consent }) => {
      const result = await createInvite(childId, email, consent);
      if ('code' in result) return result;
      setCode(result.invite);
      return null;
    },
  );
  if (code) {
    return (
      <Card style={styles.card}>
        <Text variant="subheading">Kode sudah dibuat</Text>
        <Text variant="title" selectable style={styles.code}>
          {code}
        </Text>
        <Text>{nextStep}</Text>
        <Text variant="helper">Hanya untuk {values.email.trim().toLowerCase()}, sekali pakai, berlaku 7 hari. Kode tidak bisa ditampilkan lagi setelah halaman ini ditutup.</Text>
      </Card>
    );
  }
  return (
    <Card style={styles.card}>
      <Text variant="subheading">{heading}</Text>
      <Text>{explanation}</Text>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField label="Email penerima" icon="mail" value={values.email} onChangeText={(text) => set('email', text)} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="off" />
      {consentText && (
        <Checkbox label="Saya menyetujui akun anak" checked={values.consent} onChange={(checked) => set('consent', checked)} error={errors.consent}>
          {consentText}
        </Checkbox>
      )}
      <Button title="Buat kode" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.lg, padding: spacing.xl }, code: { textAlign: 'center', letterSpacing: 2 } });
