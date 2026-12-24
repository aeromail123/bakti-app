import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { TextLink } from '@/components/ui/text-link';

import { AuthLayout } from '../components/auth-layout';
import { ConsentFields } from '../components/consent-fields';
import { useAuth } from '../hooks/use-auth';
import { useForm } from '../hooks/use-form';
import { signUpWithInvite } from '../services/auth-service';
import { validateJoin, type JoinValues } from '../validations/auth';

const EMPTY: JoinValues = { code: '', fullName: '', email: '', password: '', confirmPassword: '', acceptTerms: false, acceptPrivacy: false };

/** Pendaftaran remaja dengan kode undangan dari orang tua. */
export function JoinScreen() {
  const router = useRouter();
  const { setPendingEmail } = useAuth();
  const { values, errors, failure, submitting, set, handleSubmit } = useForm(EMPTY, validateJoin, async (v) => {
    const result = await signUpWithInvite(v);
    if (!result) {
      setPendingEmail(v.email);
      router.replace('/verify-email');
    }
    return result;
  });

  return (
    <AuthLayout showBack title="Akun Remaja" subtitle="Minta orang tuamu membuat kode lewat menu Keluarga, lalu isi di sini.">
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField
        label="Kode dari orang tua"
        icon="key"
        value={values.code}
        onChangeText={(text) => set('code', text)}
        error={errors.code}
        hint="Contoh bentuknya: 1A2B-3C4D-5E6F"
        autoCapitalize="characters"
        autoComplete="off"
        maxLength={20}
      />
      <TextField
        label="Nama Lengkap"
        icon="user"
        value={values.fullName}
        onChangeText={(text) => set('fullName', text)}
        error={errors.fullName}
        autoCapitalize="words"
        autoComplete="name"
        maxLength={100}
      />
      <TextField
        label="Email Aktif"
        icon="mail"
        value={values.email}
        onChangeText={(text) => set('email', text)}
        error={errors.email}
        hint="Harus sama dengan email yang dimasukkan orang tuamu."
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <TextField
        password
        label="Password"
        icon="lock"
        value={values.password}
        onChangeText={(text) => set('password', text)}
        error={errors.password}
        hint="Minimal 8 karakter, gabungan huruf dan angka."
        autoCapitalize="none"
        autoComplete="new-password"
      />
      <TextField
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
      <ConsentFields values={values} errors={errors} onChange={set} />
      <Button title="Buat Akun" arrow loading={submitting} onPress={handleSubmit} />
      <Text style={styles.footer}>
        Sudah punya akun? <TextLink href="/login">Masuk di sini.</TextLink>
      </Text>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({ footer: { textAlign: 'center', marginTop: 8 } });
