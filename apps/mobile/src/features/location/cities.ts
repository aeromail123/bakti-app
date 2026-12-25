import { CITY_DATA } from './cities.data.ts';

export type City = { name: string; province: string; latitude: number; longitude: number };

export const CITIES: City[] = CITY_DATA.split('\n').map((line) => {
  const [name = '', province = '', latitude, longitude] = line.split('|');
  return { name, province, latitude: Number(latitude), longitude: Number(longitude) };
});

const CENTRAL = /^(Bali|Nusa Tenggara|Sulawesi|Gorontalo|Kalimantan (Selatan|Timur|Utara))/;
const EASTERN = /^(Maluku|Papua)/;
export const cityTimeZone = ({ province }: City) =>
  EASTERN.test(province) ? 'Asia/Jayapura' : CENTRAL.test(province) ? 'Asia/Makassar' : 'Asia/Jakarta';

const normalize = (text: string) => text.trim().toLowerCase().replace(/^(kota|kabupaten|kab\.?)\s+/, '');

/** Nama yang diawali kata pencarian tampil lebih dulu. */
export function searchCities(query: string, limit = 20): City[] {
  const words = normalize(query);
  if (!words) return [];
  const starts = CITIES.filter((city) => city.name.toLowerCase().startsWith(words));
  const contains = CITIES.filter((city) => !starts.includes(city) && `${city.name} ${city.province}`.toLowerCase().includes(words));
  return [...starts, ...contains].slice(0, limit);
}

/** Kota terdekat dalam radius 50 km, dihitung di perangkat agar koordinat tidak perlu dikirim ke layanan lain. */
export function nearestCity(latitude: number, longitude: number): City | null {
  const squaredKm = (city: City) =>
    ((city.latitude - latitude) * 111) ** 2 + ((city.longitude - longitude) * 111 * Math.cos((latitude * Math.PI) / 180)) ** 2;
  let best: City | null = null;
  let distance = 50 ** 2;
  for (const city of CITIES) {
    const current = squaredKm(city);
    if (current < distance) [best, distance] = [city, current];
  }
  return best;
}
