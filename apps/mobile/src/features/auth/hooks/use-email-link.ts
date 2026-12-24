import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { exchangeEmailLink, verifyEmailLink, type EmailLinkType } from '../services/auth-service';

/** Memproses tautan email satu kali saja (tautan tidak bisa dipakai dua kali). */
export function useEmailLink(type: EmailLinkType) {
  const { token_hash: tokenHash, code } = useLocalSearchParams<{ token_hash?: string; code?: string }>();
  const [status, setStatus] = useState<'checking' | 'valid' | 'invalid'>(tokenHash || code ? 'checking' : 'invalid');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    const check = tokenHash ? verifyEmailLink(tokenHash, type) : code ? exchangeEmailLink(code) : null;
    if (!check) return;
    started.current = true;
    void check.then((failure) => setStatus(failure ? 'invalid' : 'valid'));
  }, [tokenHash, code, type]);

  return status;
}
