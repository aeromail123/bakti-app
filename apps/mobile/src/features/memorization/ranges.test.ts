import assert from 'node:assert/strict';
import { test } from 'node:test';

import { toRanges } from './ranges.ts';

test('ayat berurutan digabung, terputus di antara surah dan ayat yang terlewat', () => {
  const ayahs = [[67, 1], [67, 2], [67, 3], [67, 5], [68, 6]].map(([surah = 0, ayah = 0]) => ({ surah, ayah }));
  assert.deepEqual(toRanges(ayahs), [
    { surah: 67, from: 1, to: 3 },
    { surah: 67, from: 5, to: 5 },
    { surah: 68, from: 6, to: 6 },
  ]);
  assert.deepEqual(toRanges([]), []);
});
