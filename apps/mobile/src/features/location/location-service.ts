import * as Location from 'expo-location';

import { cityTimeZone, nearestCity, type City } from './cities';
import { locationStore } from './location-store';

export type LocationProblem = 'denied' | 'unavailable';
export const PROBLEM_MESSAGES: Record<LocationProblem, string> = {
  denied: 'Izin lokasi ditolak. Aktifkan lewat pengaturan browser atau perangkat, atau pilih kota di bawah ini.',
  unavailable: 'Lokasi belum bisa ditemukan. Pastikan layanan lokasi perangkat menyala, atau pilih kota di bawah ini.',
};

const TIMEOUT_MS = 20_000;
/** Dua angka di belakang koma (sekitar 1 km): cukup teliti untuk shalat dan kiblat, tanpa menyimpan titik persis. */
const round = (value: number) => Math.round(value * 100) / 100;

function timeout(): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS));
}

/** Mengambil lokasi dari perangkat lalu menyimpannya. `ask: false` tidak pernah memunculkan permintaan izin. */
export async function detectLocation({ ask }: { ask: boolean }): Promise<LocationProblem | null> {
  try {
    const permission = await (ask ? Location.requestForegroundPermissionsAsync() : Location.getForegroundPermissionsAsync());
    if (!permission.granted) return 'denied';
    const { coords } = await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }), timeout()]);
    const near = nearestCity(coords.latitude, coords.longitude);
    locationStore.set({
      source: 'gps',
      name: near ? `Sekitar ${near.name}` : 'Lokasi perangkat',
      latitude: round(coords.latitude),
      longitude: round(coords.longitude),
      accuracy: coords.accuracy ?? undefined,
      savedAt: Date.now(),
    });
    return null;
  } catch (error) {
    // Browser melaporkan penolakan izin dengan kode 1.
    return (error as { code?: unknown } | null)?.code === 1 ? 'denied' : 'unavailable';
  }
}

export function saveCity(city: City) {
  const { name, latitude, longitude } = city;
  locationStore.set({ source: 'city', name, latitude, longitude, timeZone: cityTimeZone(city), savedAt: Date.now() });
}
