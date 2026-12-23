import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { TextLink } from '@/components/ui/text-link';

import { AuthLayout } from '../components/auth-layout';
import { useAuth } from '../hooks/use-auth';
import type { AuthFailure } from '../services/auth-errors';
import { resendConfirmation } from '../services/auth-service';

const RESEND_DELAY_SECONDS = 60;

export function VerifyEmailScreen() {
  const { pendingEmail } = useAuth();
  const [wait, setWait] = useState(0);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<'sent' | AuthFailure | null>(null);

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  if (!pendingEmail) return <Redirect href="/login" />;

  const resend = async () => {
    setSending(true);
    const failure = await resendConfirmation(pendingEmail);
    setSending(false);
    setResult(failure ?? 'sent');
    if (!failure) setWait(RESEND_DELAY_SECONDS);
  };

  return (
    <AuthLayout title="Periksa Email Kamu" subtitle={`Tautan verifikasi dikirim ke ${pendingEmail.trim()}`}>
      {result === 'sent' && <Notice tone="success">Email verifikasi sudah dikirim ulang.</Notice>}
      {result && result !== 'sent' && <Notice tone="error">{result.message}</Notice>}
      <Text style={{ textAlign: 'center' }}>
        Buka email tersebut dan tekan tautannya untuk mengaktifkan akun. Bila belum terlihat, periksa folder Spam. Jika email
        ini sudah pernah terdaftar, langsung masuk saja.
      </Text>
      <Button
        variant="secondary"
        title={wait ? `Kirim ulang dalam ${wait} detik` : 'Kirim ulang email'}
        loading={sending}
        disabled={wait > 0}
        onPress={resend}
      />
      <Text style={{ textAlign: 'center' }}>
        Sudah verifikasi? <TextLink href="/login">Masuk di sini.</TextLink>
      </Text>
    </AuthLayout>
  );
}
