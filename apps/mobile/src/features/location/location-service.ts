import { findArea } from './boundaries';
import { loadDistricts } from './districts';
import { locationStore } from './location-store';
import { readPosition, type LocationProblem } from './position';
import { nearestRegency, provincesNear, REGENCIES, type Regency } from './regencies';

export const PROBLEM_MESSAGES: Record<LocationProblem, string> = {
  denied: 'Izin lokasi ditolak. Aktifkan lewat pengaturan browser atau perangkat, atau pilih daerahmu di bawah ini.',
  unavailable: 'Lokasi belum bisa ditemukan. Pastikan layanan lokasi perangkat menyala, atau pilih daerahmu di bawah ini.',
};

/** Di atas ini, perangkat hanya memberi perkiraan kasar (misalnya izin "lokasi presisi" dimatikan). */
export const ROUGH_ACCURACY_M = 1000;

/** Tiga angka di belakang koma, sekitar 100 m: cukup teliti untuk shalat dan kiblat, tanpa menyimpan titik persis. */
const round = (value: number) => Math.round(value * 1000) / 1000;

type Place = { regency: Regency | null; district?: string };

/** Mencari kecamatan dan kabupaten/kota di perangkat, sehingga koordinat tidak perlu dikirim ke layanan peta. */
async function placeAt(latitude: number, longitude: number): Promise<Place> {
  try {
    for (const province of provincesNear(latitude, longitude)) {
      const districts = await loadDistricts(province);
      const area = districts && findArea(districts, latitude, longitude);
      const regency = area && REGENCIES.find(({ code }) => area.k.startsWith(code));
      if (regency) return { regency, district: area.n };
    }
  } catch {} // berkas batas wilayah gagal diunduh: memakai kabupaten/kota terdekat
  return { regency: nearestRegency(latitude, longitude) };
}

/** Mengambil lokasi dari perangkat lalu menyimpannya. `ask: false` tidak pernah memunculkan permintaan izin. */
export async function detectLocation(options: { ask: boolean }): Promise<LocationProblem | null> {
  const result = await readPosition(options);
  if ('problem' in result) return result.problem;
  const { latitude, longitude, accuracy } = result.position;
  const { regency, district } = await placeAt(latitude, longitude);
  locationStore.set({
    source: 'gps',
    name: regency?.name ?? 'Lokasi perangkat',
    district,
    province: regency?.province,
    latitude: round(latitude),
    longitude: round(longitude),
    timeZone: regency?.timeZone,
    official: regency?.official,
    accuracy,
    savedAt: Date.now(),
  });
  return null;
}

export function saveRegency({ name, province, latitude, longitude, timeZone, official }: Regency) {
  locationStore.set({ source: 'city', name, province, latitude, longitude, timeZone, official, savedAt: Date.now() });
}
