import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { findArea, type Boundaries } from './boundaries.ts';
import { nearestRegency, provincesNear, REGENCIES, searchRegencies } from './regencies.ts';

const load = (province: string) => JSON.parse(readFileSync(new URL(`./districts/${province}.json`, import.meta.url), 'utf8')) as Boundaries;
function areaAt(latitude: number, longitude: number) {
  for (const province of provincesNear(latitude, longitude)) {
    const area = findArea(load(province), latitude, longitude);
    if (area) return area;
  }
  return null;
}
const nameAt = (latitude: number, longitude: number) => {
  const area = areaAt(latitude, longitude);
  return area && `${area.n}, ${REGENCIES.find(({ code }) => area.k.startsWith(code))?.name}`;
};

test('data 514 kabupaten/kota lengkap', () => {
  assert.equal(REGENCIES.length, 514);
  assert.equal(new Set(REGENCIES.map(({ code }) => code)).size, 514);
  for (const { name, province, latitude, longitude, official } of REGENCIES) {
    assert.ok(name && province && latitude > -11.1 && latitude < 6.1 && longitude > 95 && longitude < 141.1, name);
    if (official) assert.ok(Math.hypot(official.latitude - latitude, official.longitude - longitude) < 0.6, name);
  }
});

test('titik yang dikenal jatuh di daerah yang benar', () => {
  assert.equal(nameAt(-6.9025, 107.6188), 'Bandung Wetan, Kota Bandung'); // Gedung Sate
  assert.equal(nameAt(-7.0252, 107.5197), 'Soreang, Kabupaten Bandung');
  assert.equal(nameAt(-6.1754, 106.8272), 'Gambir, Kota Jakarta Pusat'); // Monas
  assert.equal(nameAt(-7.6079, 110.2038), 'Borobudur, Kabupaten Magelang');
  assert.equal(nameAt(-7.2459, 112.7378), 'Bubutan, Kota Surabaya'); // Tugu Pahlawan
  assert.equal(nameAt(0.001, 109.3222), 'Pontianak Utara, Kota Pontianak'); // Tugu Khatulistiwa
  assert.equal(nameAt(21.42, 39.83), null);
});

test('ibu kota berada di dalam batas daerahnya', () => {
  // Beberapa kabupaten memang beribu kota di dalam kota tetangganya, misalnya Kabupaten Serang.
  const inside = REGENCIES.filter(({ code, latitude, longitude }) => areaAt(latitude, longitude)?.k.startsWith(code)).length;
  assert.ok(inside >= 505, String(inside));
});

test('pencarian nama, ibu kota, dan singkatan', () => {
  assert.deepEqual(searchRegencies('bandung').slice(0, 3).map(({ name }) => name).sort(), ['Kabupaten Bandung', 'Kabupaten Bandung Barat', 'Kota Bandung']);
  assert.equal(searchRegencies('kab bogor')[0]?.name, 'Kabupaten Bogor');
  assert.equal(searchRegencies('soreang')[0]?.name, 'Kabupaten Bandung');
  assert.equal(searchRegencies('  ').length + searchRegencies('zzz').length, 0);
});

test('daerah terdekat untuk titik di laut', () => {
  assert.ok(nearestRegency(-5.95, 106.85)?.name.includes('Jakarta'));
  assert.equal(nearestRegency(21.42, 39.83), null);
});
