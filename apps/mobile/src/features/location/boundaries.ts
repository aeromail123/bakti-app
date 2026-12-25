/** Batas wilayah dalam format TopoJSON: garis disimpan sekali dan dipakai bersama oleh daerah yang bertetangga. */
/** `k`: kode kecamatan (lima huruf pertamanya kode kabupaten/kota), `n`: nama kecamatan. */
export type Area = { k: string; n: string };
type Ring = number[];
type Geometry = { type: 'Polygon'; arcs: Ring[]; properties: Area } | { type: 'MultiPolygon'; arcs: Ring[][]; properties: Area } | { type: null };
export type Boundaries = {
  arcs: number[][][];
  transform: { scale: number[]; translate: number[] };
  objects: Record<string, { geometries: Geometry[] }>;
};

/**
 * Kecamatan yang memuat titik ini, atau null bila di luar semua batas.
 * Menghitung berapa kali garis mendatar dari titik ke timur memotong batas: ganjil berarti di dalam.
 */
export function findArea({ arcs, transform, objects }: Boundaries, latitude: number, longitude: number): Area | null {
  const [scaleX = 1, scaleY = 1] = transform.scale;
  const [offsetX = 0, offsetY = 0] = transform.translate;
  const x = (longitude - offsetX) / scaleX;
  const y = (latitude - offsetY) / scaleY;

  const crossings = arcs.map((arc) => {
    let [px, py] = [0, 0];
    let odd = false;
    arc.forEach(([dx = 0, dy = 0], index) => {
      const [nx, ny] = [px + dx, py + dy];
      if (index > 0 && py > y !== ny > y && x < ((nx - px) * (y - py)) / (ny - py) + px) odd = !odd;
      [px, py] = [nx, ny];
    });
    return odd;
  });

  for (const { geometries } of Object.values(objects)) {
    for (const geometry of geometries) {
      if (geometry.type === null) continue;
      const rings = geometry.type === 'Polygon' ? geometry.arcs : geometry.arcs.flat();
      // Nomor negatif (~i) berarti garis yang sama ditelusuri terbalik; jumlah perpotongannya tetap.
      const inside = rings.flat().filter((index) => crossings[index < 0 ? ~index : index]).length % 2 === 1;
      if (inside) return geometry.properties;
    }
  }
  return null;
}
