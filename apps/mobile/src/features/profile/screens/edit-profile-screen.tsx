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
import type { Profile } from '@/types/database';

import { useProfile } from '../hooks/use-profile';
import { ProfileGate } from '../profile-gate';
import { updateProfile } from '../services/profile-service';

export function EditProfileScreen() {
  return (
    <Screen title="Ubah Profil" back="/profile" width="form">
      <ProfileGate>{(profile) => <EditProfileForm profile={profile} />}</ProfileGate>
    </Screen>
  );
}

function EditProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { userId, setProfile } = useProfile();
  const phoneRef = useRef<TextInputInstance>(null);
  const { values, errors, failure, submitting, set, handleSubmit } = useForm(
    { fullName: profile.full_name, phone: profile.phone },
    validateProfile,
    async (v) => {
      const result = await updateProfile(userId, v);
      if ('failure' in result) return result.failure;
      setProfile(result.data);
      router.replace('/profile');
      return null;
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
        label="Nomor Handphone"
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
