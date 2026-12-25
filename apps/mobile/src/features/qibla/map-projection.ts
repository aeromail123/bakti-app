import { bearing, distanceKm } from './qibla.ts';

type Point = { latitude: number; longitude: number };

/**
 * Proyeksi azimut berjarak sama dengan pengguna di tengah: arah dan jarak dari pusat selalu benar,
 * sehingga garis lurus ke Ka'bah di peta ini sama dengan sudut kiblat di kompas.
 */
export function project(center: Point, point: Point, radiusKm: number, radius: number) {
  const angle = (bearing(center, point) * Math.PI) / 180;
  const distance = (distanceKm(center, point) / radiusKm) * radius;
  return { x: distance * Math.sin(angle), y: -distance * Math.cos(angle) };
}

const MAX_KM = 20_015; // setengah keliling bumi

function contains(ring: number[], { latitude, longitude }: Point) {
  let inside = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const [xi = 0, yi = 0, xj = 0, yj = 0] = [ring[i], ring[i + 1], ring[j], ring[j + 1]];
    if (yi > latitude !== yj > latitude && longitude < ((xj - xi) * (latitude - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * Jalur SVG daratan di sekitar pengguna. `outline` memuat daratan yang mengelilingi titik di balik bumi:
 * bila diisi warna, seluruh peta akan tertutup, jadi cukup digambar garis tepinya.
 */
export function landPaths(land: number[][], center: Point, radiusKm: number, radius: number) {
  const antipode = { latitude: -center.latitude, longitude: center.longitude > 0 ? center.longitude - 180 : center.longitude + 180 };
  const filled: string[] = [];
  const outline: string[] = [];
  for (const ring of land) {
    let nearest = MAX_KM;
    let path = '';
    for (let i = 0; i < ring.length; i += 2) {
      const point = { longitude: ring[i] ?? 0, latitude: ring[i + 1] ?? 0 };
      nearest = Math.min(nearest, distanceKm(center, point));
      const { x, y } = project(center, point, radiusKm, radius);
      path += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    if (nearest < radiusKm) (contains(ring, antipode) ? outline : filled).push(`${path}Z`);
  }
  return { filled: filled.join(''), outline: outline.join('') };
}
