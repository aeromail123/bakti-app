import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatHijri, hijriRange, islamicDays, toHijri, type HijriStart } from './hijri.ts';

const months: HijriStart[] = [
  { hijri_year: 1448, hijri_month: 7, starts_on: '2026-12-10' },
  { hijri_year: 1448, hijri_month: 8, starts_on: '2027-01-09' },
  { hijri_year: 1448, hijri_month: 9, starts_on: '2027-02-08' },
  { hijri_year: 1448, hijri_month: 10, starts_on: '2027-03-10' },
];
const text = (date: string) => {
  const hijri = toHijri(date, months);
  return hijri && formatHijri(hijri);
};

test('tanggal Hijriah mengikuti awal bulan Kemenag', () => {
  assert.equal(text('2026-12-26'), '17 Rajab 1448 H');
  assert.equal(text('2027-01-01'), '23 Rajab 1448 H');
  assert.equal(text('2027-01-08'), '30 Rajab 1448 H');
  assert.equal(text('2027-02-08'), '1 Ramadan 1448 H');
});

test('di luar daftar tidak ditebak', () => {
  assert.equal(text('2026-12-09'), null);
  assert.equal(text('2027-04-07'), '29 Syawal 1448 H');
  assert.equal(text('2027-04-08'), null);
  assert.equal(toHijri('2027-01-01', []), null);
});

test('hari besar jatuh pada tanggal kalender resmi', () => {
  assert.deepEqual(
    islamicDays('2027-01-01', '2027-04-01', months).map(({ date, name }) => `${date} ${name}`),
    ['2027-01-05 Isra Mikraj', '2027-01-23 Nisfu Syakban', '2027-02-08 Awal Ramadan', '2027-02-24 Nuzulul Quran', '2027-03-10 Idulfitri'],
  );
});

test('judul rentang bulan', () => {
  assert.equal(hijriRange('2027-01-01', '2027-01-31', months), 'Rajab – Syakban 1448 H');
  assert.equal(hijriRange('2027-05-01', '2027-05-31', months), null);
});
