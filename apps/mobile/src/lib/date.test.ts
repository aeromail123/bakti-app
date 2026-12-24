import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addDays, addMonths, ageOn, dateRange, dayName, formatDateInput, formatDateLong, formatMonth, parseDateInput, startOfMonth, startOfWeek, todayIso,
} from './date.ts';

test('garis miring disisipkan saat mengetik dan menghapus', () => {
  const cases = { '1': '1', '17': '17', '170': '17/0', '17/05': '17/05', '17051990': '17/05/1990', '17/05/19901': '17/05/1990', 'a1b7': '17', '': '' };
  for (const [input, expected] of Object.entries(cases)) assert.equal(formatDateInput(input), expected, input);
});

test('tanggal yang tidak ada di kalender ditolak', () => {
  assert.equal(parseDateInput('17/05/1990'), '1990-05-17');
  assert.equal(parseDateInput('29/02/2000'), '2000-02-29');
  for (const input of ['29/02/2001', '31/04/1990', '00/01/1990', '01/13/1990', '1/5/1990', '17/05/90', '']) assert.equal(parseDateInput(input), null, input);
});

test('usia dihitung tepat pada hari ulang tahun', () => {
  const today = new Date(2026, 11, 24);
  assert.equal(ageOn('2008-12-24', today), 18);
  assert.equal(ageOn('2008-12-25', today), 17);
  assert.equal(ageOn('2009-01-01', today), 17);
});

test('tanggal ditampilkan dalam bahasa Indonesia', () => assert.equal(formatDateLong('1990-05-17'), '17 Mei 1990'));

test('pekan dimulai Senin dan melewati pergantian tahun', () => {
  assert.equal(startOfWeek('2026-12-24'), '2026-12-21');
  assert.equal(startOfWeek('2026-12-27'), '2026-12-21');
  assert.equal(startOfWeek('2027-01-01'), '2026-12-28');
  assert.equal(dayName('2026-12-24'), 'Kamis');
});

test('perhitungan hari dan bulan', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addMonths('2026-12-24', 1), '2027-01-01');
  assert.equal(addMonths('2027-03-31', -1), '2027-02-01');
  assert.equal(startOfMonth('2026-12-24'), '2026-12-01');
  assert.equal(formatMonth('2026-12-24'), 'Desember 2026');
  assert.equal(dateRange('2028-02-01', addMonths('2028-02-01', 1)).length, 29);
  assert.equal(todayIso(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
});
