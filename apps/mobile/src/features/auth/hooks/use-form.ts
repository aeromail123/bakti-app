import { useRef, useState } from 'react';

import type { AuthFailure } from '../services/auth-errors';
import type { Errors } from '../validations/auth';

/** Mengelola nilai, error, dan status kirim sebuah form. */
export function useForm<T extends object>(
  initial: T,
  validate: (values: T) => Errors<T>,
  submit: (values: T) => Promise<AuthFailure | null>,
) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors<T>>({});
  const [failure, setFailure] = useState<AuthFailure | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const busy = useRef(false); // mencegah kirim ganda saat tombol ditekan cepat

  const latest = useRef(initial); // nilai terbaru, agar dua perubahan beruntun (mis. isi otomatis) tidak saling menimpa

  const update = (change: (current: T) => Partial<T>) => {
    latest.current = { ...latest.current, ...change(latest.current) };
    setValues(latest.current);
    // Error yang sudah tampil diperbarui saat diketik; error baru menunggu sampai tombol ditekan.
    const found = validate(latest.current);
    setErrors((shown) =>
      Object.fromEntries(Object.keys(shown).flatMap((k) => (found[k as keyof T] ? [[k, found[k as keyof T]]] : []))) as Errors<T>,
    );
  };

  const set = <K extends keyof T>(key: K, value: T[K]) => update(() => ({ [key]: value }) as unknown as Partial<T>);

  const handleSubmit = async () => {
    if (busy.current) return;
    const current = latest.current;
    const found = validate(current);
    setErrors(found);
    setFailure(null);
    if (Object.keys(found).length) return;
    busy.current = true;
    setSubmitting(true);
    const result = await submit(current);
    busy.current = false;
    setSubmitting(false);
    setFailure(result);
  };

  return { values, errors, failure, submitting, set, update, handleSubmit };
}
