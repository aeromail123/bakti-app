import type { OfficialPoint } from '@/features/prayer/prayer-times';
import { createDeviceStore, isRecord } from '@/lib/device-store';

export type SavedLocation = {
  source: 'gps' | 'city';
  /** Nama kabupaten/kota, atau keterangan umum bila di luar Indonesia. */
  name: string;
  /** Nama kecamatan, hanya dari GPS. */
  district?: string;
  province?: string;
  latitude: number;
  longitude: number;
  /** Kosong bila di luar Indonesia: memakai zona waktu perangkat. */
  timeZone?: string;
  /** Titik acuan jadwal Kemenag untuk daerah ini. */
  official?: OfficialPoint;
  /** Ketelitian GPS dalam meter, bila dilaporkan perangkat. */
  accuracy?: number;
  savedAt: number;
};

const within = (value: unknown, limit: number): value is number => typeof value === 'number' && Math.abs(value) <= limit;

/** Lokasi hanya disimpan di perangkat ini dan tidak dikirim ke server. */
export const locationStore = createDeviceStore<SavedLocation>('bakti.location.v2', (raw) =>
  isRecord(raw) && within(raw.latitude, 90) && within(raw.longitude, 180) && typeof raw.name === 'string' ? (raw as SavedLocation) : null,
);
