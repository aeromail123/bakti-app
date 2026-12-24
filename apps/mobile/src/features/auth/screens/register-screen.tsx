import { useRouter } from 'expo-router';
import { useRef } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DateField } from '@/components/ui/date-field';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { TextLink } from '@/components/ui/text-link';
import { APP_NAME } from '@/constants/brand';

import { AuthLayout } from '../components/auth-layout';
import { useAuth } from '../hooks/use-auth';
import { useForm } from '../hooks/use-form';
import { signUp } from '../services/auth-service';
import { validateRegister, type RegisterValues } from '../validations/auth';

const EMPTY: RegisterValues = {
  fullName: '',
  email: '',
  birthDate: '',
  phone: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false,
  acceptPrivacy: false,
};

export function RegisterScreen() {
  const router = useRouter();
  const { setPendingEmail } = useAuth();
  const emailRef = useRef<TextInputInstance>(null);
  const birthRef = useRef<TextInputInstance>(null);
  const phoneRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const { values, errors, failure, submitting, set, handleSubmit } = useForm(EMPTY, validateRegister, async (v) => {
    const result = await signUp(v);
    if (!result) {
      setPendingEmail(v.email);
      router.replace('/verify-email');
    }
    return result;
  });

  return (
    <AuthLayout
      showBack
      title={`Buat Akun ${APP_NAME}`}
      subtitle="Mari bergabung untuk mendampingi anak tumbuh dalam kebaikan.">
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField
        label="Nama Lengkap"
        icon="user"
        value={values.fullName}
        onChangeText={(text) => set('fullName', text)}
        error={errors.fullName}
        autoCapitalize="words"
        autoComplete="name"
        maxLength={100}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <TextField
        ref={emailRef}
        label="Email Aktif"
        icon="mail"
        value={values.email}
        onChangeText={(text) => set('email', text)}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => birthRef.current?.focus()}
      />
      <DateField
        ref={birthRef}
        label="Tanggal Lahir"
        value={values.birthDate}
        onChangeText={(text) => set('birthDate', text)}
        error={errors.birthDate}
        autoComplete="birthdate-full"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => phoneRef.current?.focus()}
      />
      <TextField
        ref={phoneRef}
        label="Nomor Handphone (opsional)"
        icon="phone"
        value={values.phone}
        onChangeText={(text) => set('phone', text)}
        error={errors.phone}
        hint="Contoh: 081234567890. Luar negeri: awali dengan + dan kode negara."
        keyboardType="phone-pad"
        autoComplete="tel"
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
        label="Konfirmasi Password"
        icon="lock"
        value={values.confirmPassword}
        onChangeText={(text) => set('confirmPassword', text)}
        error={errors.confirmPassword}
        autoCapitalize="none"
        autoComplete="new-password"
        returnKeyType="done"
      />
      <View>
        <Checkbox
          label="Saya menyetujui Syarat dan Ketentuan"
          checked={values.acceptTerms}
          onChange={(checked) => set('acceptTerms', checked)}
          error={errors.acceptTerms}
          link={<TextLink href="/legal/terms">Syarat & Ketentuan</TextLink>}>
          Saya menyetujui
        </Checkbox>
        <Checkbox
          label="Saya menyetujui Kebijakan Privasi"
          checked={values.acceptPrivacy}
          onChange={(checked) => set('acceptPrivacy', checked)}
          error={errors.acceptPrivacy}
          link={<TextLink href="/legal/privacy">Kebijakan Privasi</TextLink>}>
          Saya menyetujui
        </Checkbox>
      </View>
      <Button title="Daftar Sekarang" arrow loading={submitting} onPress={handleSubmit} />
      <Text style={styles.footer}>
        Sudah punya akun? <TextLink href="/login">Masuk di sini.</TextLink>
      </Text>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({ footer: { textAlign: 'center', marginTop: 8 } });
