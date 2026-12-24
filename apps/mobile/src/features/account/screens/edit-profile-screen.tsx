import { useRouter } from 'expo-router';
import { useRef } from 'react';
import { StyleSheet, type TextInputInstance } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useForm } from '@/features/auth/hooks/use-form';
import { validateProfile } from '@/features/auth/validations/auth';

import { useAccount } from '../hooks/use-account';
import { updateProfile } from '../services/account-service';

export function EditProfileScreen() {
  return (
    <Screen title="Ubah Profil" back="/profile" width="form">
      <EditProfileForm />
    </Screen>
  );
}

function EditProfileForm() {
  const router = useRouter();
  const { userId, profile, reload } = useAccount();
  const phoneRef = useRef<TextInputInstance>(null);
  const { values, errors, failure, submitting, set, handleSubmit } = useForm(
    { fullName: profile.full_name, phone: profile.phone ?? '' },
    validateProfile,
    async (v) => {
      const result = await updateProfile(userId, v);
      if (!result) {
        await reload();
        router.replace('/profile');
      }
      return result;
    },
  );

  return (
    <Card style={styles.form}>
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
        onSubmitEditing={() => phoneRef.current?.focus()}
      />
      <TextField
        ref={phoneRef}
        label="Nomor Handphone (opsional)"
        icon="phone"
        value={values.phone}
        onChangeText={(text) => set('phone', text)}
        error={errors.phone}
        keyboardType="phone-pad"
        autoComplete="tel"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
      />
      <Button title="Simpan" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.lg, padding: spacing.xl } });
