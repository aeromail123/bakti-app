import type { ComponentProps } from 'react';

import { formatDateInput } from '@/lib/date';

import { TextField } from './text-field';

type Props = Omit<ComponentProps<typeof TextField>, 'icon' | 'keyboardType' | 'maxLength' | 'hint'>;

/** Kolom tanggal HH/BB/TTTT yang bisa diketik cepat di semua perangkat. */
export function DateField({ onChangeText, ...props }: Props) {
  return (
    <TextField
      icon="calendar"
      hint="Tanggal/bulan/tahun. Contoh: 17/05/1990"
      keyboardType="number-pad"
      maxLength={10}
      onChangeText={(text) => onChangeText?.(formatDateInput(text))}
      {...props}
    />
  );
}
