import { useCallback, useEffect, useRef, useState } from 'react';

export type AsyncState<T> = { data: T | null; failed: boolean; reload: () => Promise<void> };

/** Memuat data saat halaman dibuka atau saat `load` berubah (bungkus dengan useCallback). Jawaban lama diabaikan. */
export function useAsync<T>(load: () => Promise<T>): AsyncState<T> {
  const [state, setState] = useState<{ data: T | null; failed: boolean }>({ data: null, failed: false });
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latest.current;
    try {
      const data = await load();
      if (request === latest.current) setState({ data, failed: false });
    } catch {
      if (request === latest.current) setState((current) => ({ ...current, failed: true }));
    }
  }, [load]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state diisi setelah data diterima
    void reload();
    return () => {
      latest.current += 1;
    };
  }, [reload]);

  return { ...state, reload };
}
