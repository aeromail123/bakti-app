import assert from 'node:assert/strict';
import { test } from 'node:test';

import { dateIn, DEFAULT_SETTINGS, formatCountdown, formatTime, nextPrayer, prayerTimesOn, zoneLabel } from './prayer-times.ts';

const JAKARTA = { latitude: -6.18, longitude: 106.83, timeZone: 'Asia/Jakarta' };
const SURABAYA = { latitude: -7.26, longitude: 112.75, timeZone: 'Asia/Jakarta' };
const JAYAPURA = { latitude: -2.53, longitude: 140.72, timeZone: 'Asia/Jayapura' };
const minutes = (text: string) => Number(text.slice(0, 2)) * 60 + Number(text.slice(3));

// Jadwal Bimas Islam Kemenag yang dimuat liputan6.com, detik.com, dan kompas.com: Subuh, Dzuhur, Ashar, Maghrib, Isya.
const PUBLISHED = [
  [JAKARTA, '2026-01-25', '04:33 12:08 15:30 18:20 19:33'],
  [JAKARTA, '2026-05-15', '04:35 11:53 15:14 17:47 18:59'],
  [JAKARTA, '2026-07-31', '04:45 12:03 15:24 17:58 19:09'],
  [JAKARTA, '2026-09-30', '04:24 11:46 14:52 17:50 18:59'],
  [JAKARTA, '2026-10-31', '04:09 11:40 14:54 17:49 19:00'],
  [JAKARTA, '2026-12-01', '04:06 11:45 15:10 17:58 19:13'],
  [JAKARTA, '2026-12-25', '04:15 11:56 15:22 18:10 19:26'],
  [SURABAYA, '2026-12-01', '03:40 11:22 14:46 17:37 18:52'],
  [SURABAYA, '2026-12-22', '03:48 11:31 14:57 17:47 19:03'],
  [JAYAPURA, '2026-09-30', '04:09 11:31 14:30 17:34 18:42'],
  [JAYAPURA, '2026-10-31', '03:58 11:24 14:42 17:30 18:40'],
] as const;

test('metode Kemenag berselisih paling banyak 1 menit dari jadwal resmi', () => {
  for (const [place, date, published] of PUBLISHED) {
    const times = prayerTimesOn(date, place, DEFAULT_SETTINGS).filter((item) => item.key !== 'sunrise');
    published.split(' ').forEach((expected, index) => {
      const item = times[index];
      assert.ok(item?.time);
      const difference = minutes(formatTime(item.time, place.timeZone)) - minutes(expected);
      assert.ok(Math.abs(difference) <= 1, `${date} ${item.key}: selisih ${difference} menit`);
    });
  }
});

test('waktu terbit sesuai jadwal resmi', () => {
  const sunrise = (place: typeof JAKARTA, date: string) => formatTime(prayerTimesOn(date, place, DEFAULT_SETTINGS)[1]?.time ?? new Date(0), place.timeZone);
  assert.ok(Math.abs(minutes(sunrise(SURABAYA, '2026-12-22')) - minutes('05:08')) <= 1);
  assert.ok(Math.abs(minutes(sunrise(JAKARTA, '2026-09-30')) - minutes('05:35')) <= 1);
});

test('shalat berikutnya, termasuk Subuh esok hari', () => {
  const at = (time: string) => nextPrayer(new Date(`2026-12-25T${time}:00+07:00`), JAKARTA, DEFAULT_SETTINGS);
  assert.deepEqual([at('03:00')?.key, at('05:00')?.key, at('12:30')?.key, at('18:00')?.key], ['fajr', 'dhuhr', 'asr', 'maghrib']);
  const late = at('23:00');
  assert.ok(late?.tomorrow && late.key === 'fajr');
  assert.equal(dateIn(late.time, 'Asia/Jakarta'), '2026-12-26');
});

test('Ashar Hanafi lebih akhir', () => {
  const asr = (madhab: 'shafi' | 'hanafi') => prayerTimesOn('2026-12-25', JAKARTA, { method: 'kemenag', asr: madhab })[3]?.time?.getTime() ?? 0;
  assert.ok(asr('hanafi') - asr('shafi') > 30 * 60_000);
});

test('dekat kutub tidak menghasilkan waktu rusak', () => {
  for (const item of prayerTimesOn('2026-06-21', { latitude: 69.65, longitude: 18.96, timeZone: 'Europe/Oslo' }, { method: 'mwl', asr: 'shafi' }))
    assert.ok(item.time === null || Number.isFinite(item.time.getTime()));
});

test('format', () => {
  assert.equal(formatCountdown(3_723_000), '01:02:03');
  assert.equal(formatCountdown(-5), '00:00:00');
  assert.equal(formatTime(new Date('2026-12-24T17:05:00Z'), 'Asia/Jakarta'), '00:05');
  assert.deepEqual([zoneLabel('Asia/Makassar'), zoneLabel('America/New_York')], ['WITA', 'America/New York']);
});
