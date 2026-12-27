import assert from 'node:assert/strict';
import { test } from 'node:test';

import { afterAyah } from './queue.ts';

const firstAyah = (surah: number) => (surah === 1 || surah === 9 ? 1 : 0);
const base = { current: { surah: 112, ayah: 4 }, ayahs: 4, queue: [], firstAyah };

test('berlanjut ke ayat berikutnya, lalu berhenti di akhir surah', () => {
  assert.deepEqual(afterAyah({ ...base, current: { surah: 112, ayah: 0 }, repeat: 'off' })?.next, { surah: 112, ayah: 1 });
  assert.equal(afterAyah({ ...base, repeat: 'off' }), null);
});
test('mengulang ayat atau surah', () => {
  assert.deepEqual(afterAyah({ ...base, repeat: 'ayah' })?.next, { surah: 112, ayah: 4 });
  assert.deepEqual(afterAyah({ ...base, repeat: 'surah', queue: [1] }), { next: { surah: 112, ayah: 0 }, queue: [1] });
});
test('antrean diambil dari depan', () => {
  assert.deepEqual(afterAyah({ ...base, repeat: 'off', queue: [1, 9] }), { next: { surah: 1, ayah: 1 }, queue: [9] });
});
