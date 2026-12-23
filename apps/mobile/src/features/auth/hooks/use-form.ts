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

  const set = <K extends keyof T>(key: K, value: T[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    // Error yang sudah tampil diperbarui saat diketik; error baru menunggu sampai tombol ditekan.
    if (Object.keys(errors).length) {
      const latest = validate(next);
      setErrors((shown) =>
        Object.fromEntries(Object.keys(shown).flatMap((k) => (latest[k as K] ? [[k, latest[k as K]]] : []))) as Errors<T>,
      );
    }
  };

  const handleSubmit = async () => {
    if (busy.current) return;
    const found = validate(values);
    setErrors(found);
    setFailure(null);
    if (Object.keys(found).length) return;
    busy.current = true;
    setSubmitting(true);
    const result = await submit(values);
    busy.current = false;
    setSubmitting(false);
    setFailure(result);
  };

  return { values, errors, failure, submitting, set, handleSubmit };
}
