import { useRef, useState } from 'react';
import { StyleSheet, type TextInputInstance } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useForm } from '@/features/auth/hooks/use-form';
import { validateReset, type Errors, type ResetValues } from '@/features/auth/validations/auth';

import { useAccount } from '../hooks/use-account';
import { changePassword } from '../services/account-service';

type Values = ResetValues & { current: string };

const validate = (values: Values): Errors<Values> => ({
  ...(values.current ? {} : { current: 'Password saat ini wajib diisi.' }),
  ...validateReset(values),
});

export function ChangePasswordScreen() {
  const { email } = useAccount();
  const [done, setDone] = useState(false);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<Values>(
    { current: '', password: '', confirmPassword: '' },
    validate,
    async (v) => {
      const result = await changePassword(email, v.current, v.password);
      setDone(!result);
      return result;
    },
  );

  return (
    <Screen title="Ganti Password" back="/profile" width="form">
      {done ? (
        <Notice tone="success">Password berhasil diganti. Perangkat lain sudah dikeluarkan dari akunmu.</Notice>
      ) : (
        <Card style={styles.form}>
          {failure && <Notice tone="error">{failure.message}</Notice>}
          <TextField
            password
            label="Password Saat Ini"
            icon="lock"
            value={values.current}
            onChangeText={(text) => set('current', text)}
            error={errors.current}
            autoCapitalize="none"
            autoComplete="current-password"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <TextField
            ref={passwordRef}
            password
            label="Password Baru"
            icon="lock"
            value={values.password}
            onChangeText={(text) => set('password', text)}
            error={errors.password}
            hint="Minimal 8 karakter, gabungan huruf dan angka."
            autoCapitalize="none"
            autoComplete="new-password"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => confirmRef.current?.focus()}
          />
          <TextField
            ref={confirmRef}
            password
            label="Ulangi Password Baru"
            icon="lock"
            value={values.confirmPassword}
            onChangeText={(text) => set('confirmPassword', text)}
            error={errors.confirmPassword}
            autoCapitalize="none"
            autoComplete="new-password"
            returnKeyType="go"
            onSubmitEditing={handleSubmit}
          />
          <Button title="Simpan password" loading={submitting} onPress={handleSubmit} />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.lg, padding: spacing.xl } });
