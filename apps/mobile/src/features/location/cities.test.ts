import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CITIES, cityTimeZone, nearestCity, searchCities } from './cities.ts';

const city = (name: string) => searchCities(name)[0];

test('semua kota berada di wilayah Indonesia', () => {
  for (const { name, province, latitude, longitude } of CITIES) assert.ok(name && province && latitude > -11.1 && latitude < 6.1 && longitude > 95 && longitude < 141.1, name);
});

test('pencarian dan zona waktu', () => {
  assert.equal(city('Kota Bandung')?.name, 'Bandung');
  assert.equal(searchCities('zzz').length, 0);
  assert.equal(searchCities('  ').length, 0);
  const zones = ['Medan', 'Pontianak', 'Balikpapan', 'Makassar', 'Denpasar', 'Ambon', 'Merauke'].map((name) => cityTimeZone(city(name)!));
  assert.deepEqual(zones, ['Asia/Jakarta', 'Asia/Jakarta', 'Asia/Makassar', 'Asia/Makassar', 'Asia/Makassar', 'Asia/Jayapura', 'Asia/Jayapura']);
});

test('kota terdekat', () => {
  assert.equal(nearestCity(-7.26, 112.75)?.name, 'Surabaya');
  assert.equal(nearestCity(21.42, 39.83), null);
});
