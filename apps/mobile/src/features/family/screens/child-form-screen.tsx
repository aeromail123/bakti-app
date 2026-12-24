import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DateField } from '@/components/ui/date-field';
import { Notice } from '@/components/ui/notice';
import { StateView } from '@/components/ui/state-view';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useForm } from '@/features/auth/hooks/use-form';
import type { Errors } from '@/features/auth/validations/auth';
import { ageOn, displayDate, parseDateInput } from '@/lib/date';

import { FamilyPage } from '../family-page';
import { saveChild } from '../family-service';

type Values = { name: string; birthDate: string; consent: boolean };

export function NewChildScreen() {
  return (
    <FamilyPage title="Tambah Anak" width="form" parentOnly>
      {() => <ChildForm id={null} initial={{ name: '', birthDate: '', consent: false }} />}
    </FamilyPage>
  );
}

export function EditChildScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <FamilyPage title="Ubah Profil Anak" back={`/family/child/${id}`} width="form" parentOnly>
      {(family) => {
        const child = family.children.find((item) => item.id === id);
        if (!child || child.user_id) return <StateView icon="search" title="Profil tidak bisa diubah" message="Anak yang sudah punya akun mengubah profilnya sendiri." />;
        return <ChildForm id={id} initial={{ name: child.name, birthDate: displayDate(child.birth_date ?? ''), consent: true }} />;
      }}
    </FamilyPage>
  );
}

function validate({ name, birthDate, consent }: Values): Errors<Values> {
  const date = parseDateInput(birthDate);
  const age = date ? ageOn(date) : -1;
  return {
    ...(name.trim().length < 2 ? { name: 'Nama minimal 2 huruf.' } : {}),
    ...(age < 0 ? { birthDate: 'Tanggal belum benar.' } : age >= 18 ? { birthDate: 'Usia 18 tahun ke atas mendaftar sendiri.' } : {}),
    ...(consent ? {} : { consent: 'Persetujuanmu diperlukan untuk menyimpan data anak.' }),
  };
}

function ChildForm({ id, initial }: { id: string | null; initial: Values }) {
  const router = useRouter();
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<Values>(initial, validate, async (v) => {
    const result = await saveChild(id, v.name.trim(), parseDateInput(v.birthDate) ?? '', v.consent);
    if (!result) router.replace(id ? `/family/child/${id}` : '/family');
    return result;
  });
  return (
    <Card style={styles.form}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField label="Nama anak" icon="user" value={values.name} onChangeText={(text) => set('name', text)} error={errors.name} hint="Boleh nama panggilan." maxLength={100} autoCapitalize="words" />
      <DateField label="Tanggal lahir anak" value={values.birthDate} onChangeText={(text) => set('birthDate', text)} error={errors.birthDate} />
      {!id && (
        <Checkbox label="Saya orang tua atau wali yang sah" checked={values.consent} onChange={(checked) => set('consent', checked)} error={errors.consent}>
          Saya orang tua atau wali yang sah dan menyetujui penyimpanan nama, tanggal lahir, dan catatan misi anak ini.
        </Checkbox>
      )}
      <Button title="Simpan" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.lg, padding: spacing.xl } });
