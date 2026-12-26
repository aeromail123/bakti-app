import assert from 'node:assert/strict';
import { test } from 'node:test';

import { REGENCIES } from '../location/regencies.ts';
import { dateIn, DEFAULT_SETTINGS, formatCountdown, formatTime, nextPrayer, prayerTimesOn, zoneLabel } from './prayer-times.ts';

const place = (code: string) => {
  const regency = REGENCIES.find((item) => item.code === code);
  assert.ok(regency, code);
  return regency;
};
const JAKARTA = place('31.71');
const minutes = (text: string) => Number(text.slice(0, 2)) * 60 + Number(text.slice(3));

// Jadwal SIHAT Kemenag: Subuh, Terbit, Dzuhur, Ashar, Maghrib, Isya. Dataran rendah, dataran tinggi, dan pegunungan Papua.
const PUBLISHED = [
  ['31.71', '2026-03-10', '04:43 05:55 12:06 15:10 18:11 19:20'], // Jakarta Pusat
  ['31.71', '2026-06-21', '04:40 05:58 11:58 15:19 17:51 19:05'],
  ['31.71', '2026-12-25', '04:15 05:35 11:56 15:22 18:10 19:26'],
  ['32.73', '2026-03-10', '04:39 05:47 12:03 15:08 18:12 19:17'], // Kota Bandung
  ['32.73', '2026-06-21', '04:38 05:52 11:55 15:15 17:51 19:01'],
  ['32.73', '2026-12-25', '04:10 05:26 11:53 15:19 18:13 19:24'],
  ['32.71', '2026-12-25', '04:14 05:30 11:56 15:23 18:16 19:27'], // Kota Bogor
  ['35.79', '2026-12-25', '03:49 05:05 11:33 15:00 17:55 19:07'], // Kota Batu
  ['33.07', '2026-06-21', '04:30 05:44 11:46 15:06 17:41 18:51'], // Wonosobo
  ['13.75', '2026-03-10', '05:11 06:18 12:32 15:38 18:39 19:43'], // Bukittinggi
  ['73.71', '2026-06-21', '04:48 06:06 12:08 15:29 18:02 19:16'], // Makassar
  ['73.71', '2026-12-25', '04:27 05:46 12:06 15:32 18:18 19:33'],
  ['94.03', '2026-03-10', '04:42 05:53 12:08 15:08 18:16 19:25'], // Paniai
  ['94.03', '2026-12-25', '04:17 05:36 11:58 15:24 18:13 19:28'],
] as const;

test('metode Kemenag mengikuti jadwal resmi, selisih paling banyak 1 menit', () => {
  let exact = 0;
  for (const [code, date, published] of PUBLISHED) {
    const { timeZone } = place(code);
    const times = prayerTimesOn(date, place(code), DEFAULT_SETTINGS);
    published.split(' ').forEach((expected, index) => {
      const item = times[index];
      assert.ok(item?.time);
      const difference = minutes(formatTime(item.time, timeZone)) - minutes(expected);
      assert.ok(Math.abs(difference) <= 1, `${code} ${date} ${item.key}: selisih ${difference} menit`);
      if (difference === 0) exact += 1;
    });
  }
  assert.ok(exact >= PUBLISHED.length * 6 - 3, `hanya ${exact} yang tepat`);
});

test('titik acuan resmi hanya dipakai metode Kemenag', () => {
  const far = { ...JAKARTA, latitude: 21.42, longitude: 39.83 };
  assert.deepEqual(prayerTimesOn('2026-12-25', far, DEFAULT_SETTINGS), prayerTimesOn('2026-12-25', JAKARTA, DEFAULT_SETTINGS));
  const mwl = { method: 'mwl', asr: 'shafi' } as const;
  assert.notDeepEqual(prayerTimesOn('2026-12-25', far, mwl), prayerTimesOn('2026-12-25', JAKARTA, mwl));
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
  const tromso = { latitude: 69.65, longitude: 18.96, timeZone: 'Europe/Oslo' };
  for (const method of ['mwl', 'kemenag'] as const)
    for (const item of prayerTimesOn('2026-06-21', tromso, { method, asr: 'shafi' })) assert.ok(item.time === null || Number.isFinite(item.time.getTime()));
});

test('format', () => {
  assert.equal(formatCountdown(3_723_000), '01:02:03');
  assert.equal(formatCountdown(-5), '00:00:00');
  assert.equal(formatTime(new Date('2026-12-24T17:05:00Z'), 'Asia/Jakarta'), '00:05');
  assert.deepEqual([zoneLabel('Asia/Makassar'), zoneLabel('America/New_York')], ['WITA', 'America/New York']);
});
