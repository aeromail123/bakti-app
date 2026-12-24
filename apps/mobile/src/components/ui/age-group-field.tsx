import { View } from 'react-native';

import { Checkbox } from './checkbox';
import { Notice } from './notice';
import { Text } from './text';

type AgeGroup = 'teen' | 'adult';
const AGE_GROUPS = [
  { value: 'teen', label: 'Remaja (13–17 tahun)' },
  { value: 'adult', label: 'Dewasa (18+)' },
] as const;

type Props = { value: AgeGroup[]; onChange: (value: AgeGroup[]) => void; error?: string };

export function AgeGroupField({ value, onChange, error }: Props) {
  return (
    <View>
      <Text variant="label">Ditujukan untuk</Text>
      {AGE_GROUPS.map((group) => (
        <Checkbox
          key={group.value}
          label={group.label}
          checked={value.includes(group.value)}
          onChange={(checked) => onChange(checked ? [...value, group.value] : value.filter((item) => item !== group.value))}>
          {group.label}
        </Checkbox>
      ))}
      {error && <Notice tone="error">{error}</Notice>}
    </View>
  );
}
