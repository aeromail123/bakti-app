import { useSyncExternalStore } from 'react';

import { deviceStorage } from './device-storage';

type Snapshot<T> = { ready: boolean; value: T | null };

/**
 * Nilai yang disimpan di perangkat dan dipakai bersama oleh beberapa layar.
 * `parse` memeriksa isi lama; kembalikan null bila bentuknya tidak dikenali.
 */
export function createDeviceStore<T>(key: string, parse: (raw: unknown) => T | null) {
  let snapshot: Snapshot<T> = { ready: false, value: null };
  let loading: Promise<void> | null = null;
  const listeners = new Set<() => void>();

  const publish = (value: T | null) => {
    snapshot = { ready: true, value };
    listeners.forEach((listener) => listener());
  };

  const load = async () => {
    let value: T | null = null;
    try {
      const raw = await deviceStorage.getItem(key);
      value = raw ? parse(JSON.parse(raw)) : null;
    } catch {} // isi rusak dianggap kosong
    if (!snapshot.ready) publish(value); // jangan menimpa nilai yang baru saja disimpan
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    loading ??= load();
    return () => void listeners.delete(listener);
  };
  const getSnapshot = () => snapshot;

  return {
    set(value: T | null) {
      publish(value);
      void (value === null ? deviceStorage.removeItem(key) : deviceStorage.setItem(key, JSON.stringify(value))).catch(() => {});
    },
    use: () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot),
  };
}

export const isRecord = (raw: unknown): raw is Record<string, unknown> => typeof raw === 'object' && raw !== null;
