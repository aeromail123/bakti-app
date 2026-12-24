import { useState } from 'react';

import type { Failure } from '@/lib/db';

import { Button } from './button';
import { ConfirmDialog } from './dialog';
import { Notice } from './notice';

type Props = { title: string; question: string; message: string; confirmLabel: string; danger?: boolean; onConfirm: () => Promise<Failure | null> };

/** Tombol yang meminta kepastian, menjalankan tindakan, lalu menampilkan pesan bila gagal. */
export function ConfirmButton({ title, question, message, confirmLabel, danger = false, onConfirm }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);

  const confirm = async () => {
    setLoading(true);
    const result = await onConfirm();
    setLoading(false);
    setOpen(false);
    setFailure(result);
  };

  return (
    <>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <Button title={title} variant="secondary" onPress={() => setOpen(true)} />
      <ConfirmDialog
        visible={open}
        danger={danger}
        title={question}
        message={message}
        confirmLabel={confirmLabel}
        loading={loading}
        onConfirm={confirm}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
