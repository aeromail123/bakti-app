import type { OfficialPoint } from '../prayer/prayer-times.ts';
import { REGENCY_DATA } from './regencies.data.ts';

export type Regency = {
  code: string;
  name: string;
  province: string;
  capital: string;
  latitude: number;
  longitude: number;
  timeZone: string;
  /** Titik acuan jadwal Kemenag. Kosong bila titik resminya keliru. */
  official?: OfficialPoint;
};

const TIME_ZONES: Record<string, string> = { '7': 'Asia/Jakarta', '8': 'Asia/Makassar', '9': 'Asia/Jayapura' };

export const REGENCIES: Regency[] = REGENCY_DATA.split('\n').map((line) => {
  const [code = '', name = '', province = '', capital = '', latitude, longitude, offset = '', horizon, officialLatitude, officialLongitude] = line.split('|');
  return {
    code,
    name,
    province,
    capital,
    latitude: Number(latitude),
    longitude: Number(longitude),
    timeZone: TIME_ZONES[offset] ?? 'Asia/Jakarta',
    official:
      horizon === '0'
        ? undefined
        : { latitude: Number(officialLatitude), longitude: Number(officialLongitude), horizon: Number(horizon) as OfficialPoint['horizon'] },
  };
});

const SHORT = /^(kota|kabupaten|kab\.?)\s+/;

/** Mencari nama daerah, ibu kota, atau provinsi. Nama yang diawali kata pencarian tampil lebih dulu. */
export function searchRegencies(query: string, limit = 20): Regency[] {
  const words = query.trim().toLowerCase().replace(/^kab\.?\s+/, 'kabupaten ');
  if (!words) return [];
  const score = ({ name, capital, province }: Regency) => {
    const full = name.toLowerCase();
    if (full.startsWith(words) || full.replace(SHORT, '').startsWith(words)) return 0;
    if (capital.toLowerCase().startsWith(words)) return 1;
    return `${full} ${capital} ${province}`.toLowerCase().includes(words) ? 2 : 3;
  };
  return REGENCIES.map((regency) => ({ regency, rank: score(regency) }))
    .filter(({ rank }) => rank < 3)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map(({ regency }) => regency);
}

/** Daerah yang ibu kotanya paling dekat, paling jauh `limitKm`. Dipakai bila titik berada di luar batas wilayah, misalnya di laut. */
export function nearestRegency(latitude: number, longitude: number, limitKm = 60): Regency | null {
  let best: Regency | null = null;
  let distance = limitKm ** 2;
  for (const regency of REGENCIES) {
    const current =
      ((regency.latitude - latitude) * 111) ** 2 + ((regency.longitude - longitude) * 111 * Math.cos((latitude * Math.PI) / 180)) ** 2;
    if (current < distance) [best, distance] = [regency, current];
  }
  return best;
}

/** Kode provinsi di sekitar titik ini, dari yang terdekat. Dekat batas provinsi bisa lebih dari satu. */
export function provincesNear(latitude: number, longitude: number): string[] {
  if (!nearestRegency(latitude, longitude, 300)) return [];
  const byDistance = REGENCIES.map(({ code, latitude: lat, longitude: lng }) => ({
    province: code.slice(0, 2),
    distance: (lat - latitude) ** 2 + (lng - longitude) ** 2,
  })).sort((a, b) => a.distance - b.distance);
  return [...new Set(byDistance.slice(0, 8).map(({ province }) => province))];
}
