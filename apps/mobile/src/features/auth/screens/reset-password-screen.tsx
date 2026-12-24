import { useRouter } from 'expo-router';
import { useRef } from 'react';
import { ActivityIndicator, type TextInputInstance } from 'react-native';

import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/notice';
import { TextField } from '@/components/ui/text-field';
import { colors } from '@/constants/theme';

import { AuthLayout } from '../components/auth-layout';
import { useEmailLink } from '../hooks/use-email-link';
import { useForm } from '../hooks/use-form';
import { updatePassword } from '../services/auth-service';
import { validateReset } from '../validations/auth';

/** Tujuan tautan "lupa password" dari email. */
export function ResetPasswordScreen() {
  const router = useRouter();
  const link = useEmailLink('recovery');
  const confirmRef = useRef<TextInputInstance>(null);
  const { values, errors, failure, submitting, set, handleSubmit } = useForm(
    { password: '', confirmPassword: '' },
    validateReset,
    async (v) => {
      const result = await updatePassword(v.password);
      if (!result) router.replace('/');
      return result;
    },
  );

  if (link === 'checking') {
    return (
      <AuthLayout title="Memeriksa Tautan" subtitle="Mohon tunggu sebentar.">
        <ActivityIndicator size="large" color={colors.primary} />
      </AuthLayout>
    );
  }
  if (link === 'invalid') {
    return (
      <AuthLayout
        title="Tautan Tidak Berlaku"
        subtitle="Tautan sudah dipakai atau kedaluwarsa. Bila kamu meminta lebih dari sekali, hanya tautan di email terakhir yang berlaku.">
        <Button title="Minta tautan baru" onPress={() => router.replace('/forgot-password')} />
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title="Buat Password Baru" subtitle="Setelah disimpan, perangkat lain akan dikeluarkan dari akunmu.">
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField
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
    </AuthLayout>
  );
}
