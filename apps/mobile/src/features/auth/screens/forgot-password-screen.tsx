import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { TextLink } from '@/components/ui/text-link';

import { AuthLayout } from '../components/auth-layout';
import { useForm } from '../hooks/use-form';
import { requestPasswordReset } from '../services/auth-service';
import { normalizeEmail, validateEmail } from '../validations/auth';

export function ForgotPasswordScreen() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { values, errors, failure, submitting, set, handleSubmit } = useForm(
    { email: '' },
    (v): { email?: string } => {
      const email = validateEmail(v.email);
      return email ? { email } : {};
    },
    async (v) => {
      const result = await requestPasswordReset(v.email);
      if (!result) setSentTo(normalizeEmail(v.email));
      return result;
    },
  );

  return (
    <AuthLayout showBack title="Lupa Password?" subtitle="Kami kirim tautan untuk membuat password baru ke email kamu.">
      {sentTo ? (
        // Pesan sama untuk email terdaftar maupun tidak, agar akun orang lain tidak bisa ditebak.
        <Notice tone="success">
          {`Jika ${sentTo} terdaftar, tautannya akan segera masuk. Buka dari perangkat dan browser yang sama dengan ini.`}
        </Notice>
      ) : (
        <>
          {failure && <Notice tone="error">{failure.message}</Notice>}
          <TextField
            label="Email"
            icon="mail"
            value={values.email}
            onChangeText={(text) => set('email', text)}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            returnKeyType="send"
            onSubmitEditing={handleSubmit}
          />
          <Button title="Kirim tautan" loading={submitting} onPress={handleSubmit} />
        </>
      )}
      <Text style={{ textAlign: 'center' }}>
        <TextLink href="/login">Kembali ke halaman masuk</TextLink>
      </Text>
    </AuthLayout>
  );
}
