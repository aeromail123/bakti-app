import { createDeviceStore, isRecord } from '@/lib/device-store';

export type SavedLocation = {
  source: 'gps' | 'city';
  name: string;
  latitude: number;
  longitude: number;
  /** Zona waktu kota yang dipilih. Kosong untuk GPS: memakai zona waktu perangkat. */
  timeZone?: string;
  /** Ketelitian GPS dalam meter, bila dilaporkan perangkat. */
  accuracy?: number;
  savedAt: number;
};

const within = (value: unknown, limit: number): value is number => typeof value === 'number' && Math.abs(value) <= limit;

/** Lokasi hanya disimpan di perangkat ini dan tidak dikirim ke server. */
export const locationStore = createDeviceStore<SavedLocation>('bakti.location', (raw) =>
  isRecord(raw) && within(raw.latitude, 90) && within(raw.longitude, 180) && typeof raw.name === 'string' ? (raw as SavedLocation) : null,
);
