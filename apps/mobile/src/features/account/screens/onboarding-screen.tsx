import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DateField } from '@/components/ui/date-field';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { TextLink } from '@/components/ui/text-link';
import { AuthLayout } from '@/features/auth/components/auth-layout';
import { useForm } from '@/features/auth/hooks/use-form';
import { signOut } from '@/features/auth/services/auth-service';
import { validateBirthDate, type Errors } from '@/features/auth/validations/auth';
import { parseDateInput } from '@/lib/date';

import { FOCUS_AREAS } from '../focus-areas';
import { useAccount } from '../hooks/use-account';
import { completeOnboarding } from '../services/account-service';

type Values = { birthDate: string; focusAreas: string[]; acceptTerms: boolean; acceptPrivacy: boolean };

/** Muncul sekali setelah akun baru masuk, atau saat ada data/persetujuan yang perlu dilengkapi. */
export function OnboardingScreen() {
  const { profile, summary, reload } = useAccount();
  const askBirthDate = !profile.birth_date;
  const askTerms = summary.pending_documents.includes('terms');
  const askPrivacy = summary.pending_documents.includes('privacy');

  const validate = (values: Values): Errors<Values> => {
    const errors: Errors<Values> = {};
    const birthDate = askBirthDate ? validateBirthDate(values.birthDate) : undefined;
    if (birthDate) errors.birthDate = birthDate;
    if (askTerms && !values.acceptTerms) errors.acceptTerms = 'Setujui Syarat & Ketentuan untuk melanjutkan.';
    if (askPrivacy && !values.acceptPrivacy) errors.acceptPrivacy = 'Setujui Kebijakan Privasi untuk melanjutkan.';
    return errors;
  };

  const { values, errors, failure, submitting, set, update, handleSubmit } = useForm<Values>(
    { birthDate: '', focusAreas: profile.focus_areas, acceptTerms: false, acceptPrivacy: false },
    validate,
    async (v) => {
      const result = await completeOnboarding(parseDateInput(v.birthDate), v.focusAreas, askTerms || askPrivacy);
      if (!result) await reload();
      return result;
    },
  );

  const toggle = (key: string, checked: boolean) =>
    update(({ focusAreas }) => ({ focusAreas: checked ? [...focusAreas, key] : focusAreas.filter((item) => item !== key) }));

  return (
    <AuthLayout
      title={summary.onboarded ? 'Lengkapi Akunmu' : 'Satu Langkah Lagi'}
      subtitle={`Assalamu’alaikum, ${profile.full_name}. Bantu kami menyesuaikan pengalamanmu.`}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      {askBirthDate && (
        <DateField
          label="Tanggal Lahir"
          value={values.birthDate}
          onChangeText={(text) => set('birthDate', text)}
          error={errors.birthDate}
          autoComplete="birthdate-full"
        />
      )}
      <View>
        <Text variant="subheading">Tujuanmu di sini</Text>
        <Text variant="helper">Boleh pilih beberapa, atau lewati.</Text>
        {FOCUS_AREAS.map(({ key, label }) => (
          <Checkbox key={key} label={label} checked={values.focusAreas.includes(key)} onChange={(checked) => toggle(key, checked)}>
            {label}
          </Checkbox>
        ))}
      </View>
      {(askTerms || askPrivacy) && (
        <View>
          <Text variant="subheading">Dokumen yang diperbarui</Text>
          {askTerms && (
            <Checkbox
              label="Saya menyetujui Syarat dan Ketentuan"
              checked={values.acceptTerms}
              onChange={(checked) => set('acceptTerms', checked)}
              error={errors.acceptTerms}
              link={<TextLink href="/legal/terms">Syarat & Ketentuan</TextLink>}>
              Saya menyetujui
            </Checkbox>
          )}
          {askPrivacy && (
            <Checkbox
              label="Saya menyetujui Kebijakan Privasi"
              checked={values.acceptPrivacy}
              onChange={(checked) => set('acceptPrivacy', checked)}
              error={errors.acceptPrivacy}
              link={<TextLink href="/legal/privacy">Kebijakan Privasi</TextLink>}>
              Saya menyetujui
            </Checkbox>
          )}
        </View>
      )}
      <Button title="Mulai Menggunakan" arrow loading={submitting} onPress={handleSubmit} />
      <Button title="Keluar" variant="secondary" disabled={submitting} onPress={() => void signOut()} />
    </AuthLayout>
  );
}
