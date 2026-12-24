import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ConfirmDialog } from '@/components/ui/dialog';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { validateEmail } from '@/features/auth/validations/auth';
import type { RoleHolder, RoleKey } from '@/types/database';

import { findUser, ROLES, setRole } from '../admin-service';

export function RolesScreen() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [message, setMessage] = useState<string | null>(null);
  const [user, setUser] = useState<RoleHolder | null>(null);
  const [change, setChange] = useState<{ role: RoleKey; granted: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const search = async () => {
    const invalid = validateEmail(email);
    setError(invalid);
    setMessage(null);
    setUser(null);
    if (invalid) return;
    setBusy(true);
    const result = await findUser(email);
    setBusy(false);
    if ('code' in result) setMessage(result.message);
    else if (result.user) setUser(result.user);
    else setError('Tidak ada akun dengan email ini. Minta orangnya mendaftar lebih dulu.');
  };

  const confirm = async () => {
    if (!user || !change) return;
    setBusy(true);
    const failure = await setRole(user.id, change.role, change.granted);
    setBusy(false);
    setChange(null);
    setMessage(failure?.message ?? null);
    if (!failure) setUser({ ...user, roles: change.granted ? [...user.roles, change.role] : user.roles.filter((role) => role !== change.role) });
  };

  const roleName = ROLES.find(({ key }) => key === change?.role)?.name ?? '';
  return (
    <Screen title="Kelola Role" subtitle="Berikan akses seperlunya. Semua perubahan tercatat." back="/admin" width="form">
      <Card style={styles.card}>
        <TextField
          label="Email pengguna"
          icon="mail"
          value={email}
          onChangeText={setEmail}
          error={error}
          keyboardType="email-address"
          autoCapitalize="none"
          returnKeyType="search"
          onSubmitEditing={() => void search()}
        />
        <Button title="Cari" loading={busy && !change} onPress={() => void search()} />
      </Card>
      {message && <Notice tone="error">{message}</Notice>}
      {user && (
        <Card style={styles.card}>
          <Text variant="subheading">{user.full_name}</Text>
          {ROLES.map(({ key, name, description }) => (
            <View key={key}>
              <Checkbox label={name} checked={user.roles.includes(key)} onChange={(granted) => setChange({ role: key, granted })}>
                {name}
              </Checkbox>
              <Text variant="helper" style={styles.description}>
                {description}
              </Text>
            </View>
          ))}
        </Card>
      )}
      <ConfirmDialog
        visible={change !== null}
        danger={change?.granted === false}
        title={change?.granted ? `Beri role ${roleName}?` : `Cabut role ${roleName}?`}
        message={`Perubahan untuk ${user?.full_name ?? ''} berlaku saat itu juga.`}
        confirmLabel={change?.granted ? 'Ya, beri role' : 'Ya, cabut role'}
        loading={busy}
        onConfirm={confirm}
        onCancel={() => setChange(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md }, description: { marginLeft: 34 } });
