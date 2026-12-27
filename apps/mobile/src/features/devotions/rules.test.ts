import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { pickOfDay, searchDevotions, type Devotion, type DevotionCategory } from './rules.ts';

const library = JSON.parse(readFileSync(new URL('./library.json', import.meta.url), 'utf8')) as { categories: DevotionCategory[]; wisdom: string[]; items: Devotion[] };

test('id sama dengan sidik jari isinya, jadi teks yang berubah kehilangan persetujuan', () => {
  for (const { id, title, arabic, latin, meaning, note, source, ayah, quote } of library.items) {
    assert.equal(id, createHash('sha256').update(JSON.stringify([title, arabic, latin, meaning, note, source, ayah, quote])).digest('hex').slice(0, 12), title);
  }
});

test('setiap teks punya kategori serta isi yang lengkap', () => {
  const used = new Set([...library.categories.flatMap((category) => category.items), ...library.wisdom]);
  assert.equal(new Set(library.items.map((item) => item.id)).size, library.items.length);
  assert.deepEqual(used, new Set(library.items.map((item) => item.id)));
  for (const item of library.items) {
    if (library.wisdom.includes(item.id)) {
      // Singkat agar intinya langsung tertangkap di Beranda.
      assert.ok(item.quote && item.quote.length <= 120, item.title);
      assert.equal(item.arabic === null, item.ayah === null, item.title);
    } else {
      assert.match(item.arabic ?? '', /[\u0621-\u064a]/, item.title);
      assert.ok(item.meaning ?? item.ayah, item.title);
    }
  }
});

test('pencarian mengabaikan tanda baca dan huruf bergaris', () => {
  const titles = (query: string) => searchDevotions(library.items, query).map((item) => item.title);
  assert.ok(titles('orang tua').length >= 4);
  assert.ok(titles('allahummaftah').includes('Doa Masuk Masjid'));
  assert.deepEqual(titles('zzzz'), []);
  assert.deepEqual(titles('  '), []);
});

test('hikmah berganti tiap hari dan aman saat kosong', () => {
  assert.notEqual(pickOfDay(library.wisdom, '2026-12-27'), pickOfDay(library.wisdom, '2026-12-28'));
  assert.equal(pickOfDay(library.wisdom, '2026-12-27'), pickOfDay(library.wisdom, '2026-12-27'));
  assert.equal(pickOfDay([], '2026-12-27'), null);
});
