import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { fromGlobalAyah, globalAyah, hasBasmalah, JUZ, searchSurahs, SURAHS } from './surahs.ts';

/** Checksum "surah|ayat|teks" seluruh 6.236 ayat. Bila gagal, teks telah berubah: JANGAN ganti angkanya, kembalikan teksnya. */
const TANZIL_UTHMANI_1_1 = '76781116345a687997d203ae154d64ceae9d06722139cd0e454c0d446f6da1d8';

test('teks Al-Qur’an tidak berubah satu karakter pun', () => {
  const hash = createHash('sha256');
  for (const { number, ayahs } of SURAHS) {
    const path = new URL(`./text/${String(number).padStart(3, '0')}.json`, import.meta.url);
    const { basmalah, ayat } = JSON.parse(readFileSync(path, 'utf8')) as { basmalah: string | null; ayat: string[] };
    assert.equal(ayat.length, ayahs, `jumlah ayat surah ${number}`);
    assert.equal(basmalah !== null, hasBasmalah(number));
    ayat.forEach((text, index) => hash.update(`${number}|${index + 1}|${index === 0 && basmalah ? `${basmalah} ` : ''}${text}\n`));
  }
  assert.equal(hash.digest('hex'), TANZIL_UTHMANI_1_1);
});

test('nomor urut ayat dan juz', () => {
  assert.equal(SURAHS.length, 114);
  assert.equal(globalAyah({ surah: 114, ayah: 6 }), 6236);
  assert.equal(globalAyah({ surah: 2, ayah: 255 }), 262);
  for (const value of [1, 7, 8, 293, 294, 6236]) assert.equal(globalAyah(fromGlobalAyah(value)), value);
  assert.equal(JUZ.length, 30);
  assert.deepEqual([JUZ[1], JUZ[14], JUZ[28], JUZ[29]].map((item) => `${item?.surah}:${item?.ayah}`), ['2:142', '17:1', '67:1', '78:1']);
});

test('pencarian surah', () => {
  const names = (query: string) => searchSurahs(query).map((surah) => surah.name);
  assert.deepEqual(names('mulk'), ['Al-Mulk']);
  assert.deepEqual(names('al baqarah'), ['Al-Baqarah']);
  assert.deepEqual(names('imran'), ["Ali 'Imran"]);
  assert.deepEqual(names('36'), ['Yasin']);
  assert.equal(names('').length, 114);
  assert.equal(names('zzz').length, 0);
});
