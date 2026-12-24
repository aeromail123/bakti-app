import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { TextLink } from '@/components/ui/text-link';
import { APP_NAME } from '@/constants/brand';
import { canChooseRememberMe } from '@/lib/session-storage';

import { AuthLayout } from '../components/auth-layout';
import { useAuth } from '../hooks/use-auth';
import { useForm } from '../hooks/use-form';
import { signIn } from '../services/auth-service';
import { validateLogin } from '../validations/auth';

export function LoginScreen() {
  const router = useRouter();
  const { setPendingEmail } = useAuth();
  const [remember, setRemember] = useState(true);
  const passwordRef = useRef<TextInputInstance>(null);
  // Setelah berhasil, AuthProvider mendeteksi sesi baru dan root layout berpindah ke dashboard.
  const { values, errors, failure, submitting, set, handleSubmit } = useForm({ email: '', password: '' }, validateLogin, (v) =>
    signIn(v.email, v.password, remember),
  );

  return (
    <AuthLayout title="Selamat Datang Kembali!" subtitle={`Mari lanjutkan perjalanan kebaikan bersama ${APP_NAME}.`}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      {failure?.code === 'email_not_confirmed' && (
        <Button
          variant="secondary"
          title="Kirim ulang email verifikasi"
          onPress={() => {
            setPendingEmail(values.email);
            router.push('/verify-email');
          }}
        />
      )}
      <TextField
        label="Email"
        icon="mail"
        value={values.email}
        onChangeText={(text) => set('email', text)}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <TextField
        ref={passwordRef}
        password
        label="Password"
        icon="lock"
        value={values.password}
        onChangeText={(text) => set('password', text)}
        error={errors.password}
        autoCapitalize="none"
        autoComplete="current-password"
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
      />
      <View style={styles.options}>
        {canChooseRememberMe && (
          <Checkbox label="Ingat saya" checked={remember} onChange={setRemember}>
            Ingat saya
          </Checkbox>
        )}
        <TextLink href="/forgot-password" style={styles.forgot}>
          Lupa password?
        </TextLink>
      </View>
      <Button title="Masuk" arrow loading={submitting} onPress={handleSubmit} />
      <Text style={styles.footer}>
        Belum punya akun? <TextLink href="/register">Daftar sekarang.</TextLink>
      </Text>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  options: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: -8 },
  forgot: { marginLeft: 'auto', paddingVertical: 12, fontSize: 15, textDecorationLine: 'none' },
  footer: { textAlign: 'center', marginTop: 8 },
});
