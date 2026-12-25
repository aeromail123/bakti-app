import assert from 'node:assert/strict';
import { test } from 'node:test';

import { angleDifference, bearing, compassName, distanceKm, KAABA, magneticDeclination, qiblaBearing } from './qibla.ts';

const near = (actual: number, expected: number, tolerance: number) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} bukan ${expected}`);

test('arah kiblat kota-kota yang sudah dikenal', () => {
  near(qiblaBearing({ latitude: -6.2, longitude: 106.82 }), 295.2, 0.1); // Jakarta
  near(qiblaBearing({ latitude: 40.71, longitude: -74.01 }), 58.5, 0.2); // New York: timur laut, bukan tenggara
  near(qiblaBearing({ latitude: 51.51, longitude: -0.13 }), 119, 0.2); // London
  near(qiblaBearing({ latitude: KAABA.latitude - 1, longitude: KAABA.longitude }), 0, 0.01); // tepat di selatan Ka'bah
});

test('jarak dan arah dasar', () => {
  near(distanceKm({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 90 }), 10007.5, 1);
  near(bearing({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 10 }), 90, 0.001);
});

test('selisih sudut memilih putaran terpendek', () => {
  assert.equal(angleDifference(350, 10), 20);
  assert.equal(angleDifference(10, 350), -20);
  assert.equal(compassName(295), 'barat laut');
  assert.equal(compassName(359), 'utara');
});

test('deklinasi magnetik', () => {
  near(magneticDeclination({ latitude: 40.7, longitude: -74 }, new Date('2026-12-25')), -12.5, 0.5);
  near(magneticDeclination({ latitude: -6.9, longitude: 107.6 }, new Date('2026-12-25')), 0.7, 0.3);
  assert.ok(Number.isFinite(magneticDeclination({ latitude: -6.9, longitude: 107.6 }, new Date('2032-01-01'))));
});

test('peta: arah garis sama dengan sudut kiblat', async () => {
  const { landPaths, project } = await import('./map-projection.ts');
  const jakarta = { latitude: -6.2, longitude: 106.82 };
  const { x, y } = project(jakarta, KAABA, 10_000, 100);
  near((Math.atan2(x, -y) * 180) / Math.PI + 360, qiblaBearing(jakarta), 0.001);
  // Daratan yang memuat titik di balik bumi tidak boleh diisi warna.
  const square = [60, -10, 90, -10, 90, 10, 60, 10];
  assert.equal(landPaths([square], { latitude: 0, longitude: -105 }, 19_000, 100).filled, '');
  assert.notEqual(landPaths([square], { latitude: 0, longitude: 70 }, 19_000, 100).filled, '');
});
