import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Card } from '@/components/ui/card';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import type { Failure } from '@/lib/db';

type Props = { heading: string; explanation: string; action: string; question: string; onConfirm: (password: string) => Promise<Failure | null> };

/** Tindakan permanen yang butuh password dan konfirmasi. */
export function PasswordConfirm({ heading, explanation, action, question, onConfirm }: Props) {
  const [password, setPassword] = useState('');
  return (
    <Card style={styles.card}>
      <Text variant="subheading">{heading}</Text>
      <Text>{explanation}</Text>
      <TextField password label="Password kamu" icon="lock" value={password} onChangeText={setPassword} autoCapitalize="none" autoComplete="current-password" />
      <ConfirmButton
        danger
        title={action}
        question={question}
        message="Tindakan ini tidak bisa dibatalkan."
        confirmLabel="Ya, lanjutkan"
        onConfirm={async () => (password ? onConfirm(password) : { code: 'password', message: 'Password wajib diisi.' })}
      />
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.lg, padding: spacing.xl } });
