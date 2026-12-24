import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/dialog';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';

import { useAccount } from '../hooks/use-account';
import { deleteAccount } from '../services/account-service';

export function DeleteAccountScreen() {
  const { email } = useAccount();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [failure, setFailure] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const askConfirmation = () => {
    setFailure(null);
    setError(password ? undefined : 'Password wajib diisi.');
    if (password) setConfirming(true);
  };

  const confirm = async () => {
    setDeleting(true);
    const result = await deleteAccount(email, password); // bila berhasil, root layout berpindah ke halaman masuk
    setDeleting(false);
    setConfirming(false);
    setFailure(result?.message ?? null);
  };

  return (
    <Screen title="Hapus Akun" back="/profile" width="form">
      <Card style={styles.card}>
        <Text>Akun, profil, dan catatan persetujuanmu akan dihapus permanen dan tidak bisa dikembalikan.</Text>
        {failure && <Notice tone="error">{failure}</Notice>}
        <TextField
          password
          label="Password"
          icon="lock"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setError(undefined);
          }}
          error={error}
          autoCapitalize="none"
          autoComplete="current-password"
          returnKeyType="done"
          onSubmitEditing={askConfirmation}
        />
        <Button title="Hapus akun saya" variant="danger" onPress={askConfirmation} />
      </Card>
      <ConfirmDialog
        danger
        visible={confirming}
        title="Hapus akun selamanya?"
        message={`Akun ${email} beserta semua datanya akan dihapus sekarang juga.`}
        confirmLabel="Ya, hapus permanen"
        loading={deleting}
        onConfirm={confirm}
        onCancel={() => setConfirming(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.lg, padding: spacing.xl } });
