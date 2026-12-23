import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { exchangeEmailLink } from '../services/auth-service';

/** Memproses kode dari tautan email satu kali saja (kode tidak bisa dipakai dua kali). */
export function useEmailLink() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const [status, setStatus] = useState<'checking' | 'valid' | 'invalid'>(code ? 'checking' : 'invalid');
  const started = useRef(false);

  useEffect(() => {
    if (!code || started.current) return;
    started.current = true;
    void exchangeEmailLink(code).then((failure) => setStatus(failure ? 'invalid' : 'valid'));
  }, [code]);

  return status;
}
