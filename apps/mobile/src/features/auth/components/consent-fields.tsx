import { View } from 'react-native';

import { Checkbox } from '@/components/ui/checkbox';
import { TextLink } from '@/components/ui/text-link';

import type { Errors, RegisterValues } from '../validations/auth';

type Consents = Pick<RegisterValues, 'acceptTerms' | 'acceptPrivacy'>;
type Props = { values: Consents; errors: Errors<Consents>; onChange: (key: keyof Consents, checked: boolean) => void };

/** Dua persetujuan terpisah untuk semua bentuk pendaftaran. */
export function ConsentFields({ values, errors, onChange }: Props) {
  return (
    <View>
      <Checkbox
        label="Saya menyetujui Syarat dan Ketentuan"
        checked={values.acceptTerms}
        onChange={(checked) => onChange('acceptTerms', checked)}
        error={errors.acceptTerms}
        link={<TextLink href="/legal/terms">Syarat & Ketentuan</TextLink>}>
        Saya menyetujui
      </Checkbox>
      <Checkbox
        label="Saya menyetujui Kebijakan Privasi"
        checked={values.acceptPrivacy}
        onChange={(checked) => onChange('acceptPrivacy', checked)}
        error={errors.acceptPrivacy}
        link={<TextLink href="/legal/privacy">Kebijakan Privasi</TextLink>}>
        Saya menyetujui
      </Checkbox>
    </View>
  );
}
