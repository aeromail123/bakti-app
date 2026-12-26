import { addDays } from '../../lib/date.ts';

export type HijriStart = { hijri_year: number; hijri_month: number; starts_on: string };
export type HijriDate = { day: number; month: number; year: number };

const MONTHS = ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Syakban', 'Ramadan', 'Syawal', 'Zulkaidah', 'Zulhijah'];
export const hijriMonthName = (month: number) => MONTHS[month - 1] ?? '';

/** Bulan yang awalnya diputuskan lewat sidang isbat, sehingga masih bisa bergeser. */
export const isDecidedByIsbat = (month: number) => month === 9 || month === 10 || month === 12;

const ISLAMIC_DAYS: readonly { month: number; day: number; name: string }[] = [
  { month: 1, day: 1, name: 'Tahun Baru Hijriah' },
  { month: 1, day: 10, name: 'Hari Asyura' },
  { month: 3, day: 12, name: 'Maulid Nabi Muhammad ﷺ' },
  { month: 7, day: 27, name: 'Isra Mikraj' },
  { month: 8, day: 15, name: 'Nisfu Syakban' },
  { month: 9, day: 1, name: 'Awal Ramadan' },
  { month: 9, day: 17, name: 'Nuzulul Quran' },
  { month: 10, day: 1, name: 'Idulfitri' },
  { month: 12, day: 9, name: 'Hari Arafah' },
  { month: 12, day: 10, name: 'Iduladha' },
];

/**
 * Tanggal Hijriah untuk satu tanggal Masehi, dari daftar awal bulan (urut naik).
 * Null di luar daftar: tanggalnya tidak ditebak. Hari ke-30 bulan terakhir pun belum pasti ada.
 */
export function toHijri(date: string, months: readonly HijriStart[]): HijriDate | null {
  const index = months.findLastIndex((month) => month.starts_on <= date);
  const start = months[index];
  if (!start) return null;
  const day = (Date.parse(date) - Date.parse(start.starts_on)) / 86_400_000 + 1;
  if (index === months.length - 1 && day > 29) return null;
  return { day, month: start.hijri_month, year: start.hijri_year };
}

export const formatHijri = ({ day, month, year }: HijriDate) => `${day} ${hijriMonthName(month)} ${year} H`;

export type IslamicDay = { date: string; name: string; hijri: HijriDate };

/** Hari besar Islam dalam rentang [from, until). */
export function islamicDays(from: string, until: string, months: readonly HijriStart[]): IslamicDay[] {
  return months
    .flatMap((start) =>
      ISLAMIC_DAYS.filter((item) => item.month === start.hijri_month).map(({ day, month, name }) => ({
        date: addDays(start.starts_on, day - 1),
        name,
        hijri: { day, month, year: start.hijri_year },
      })),
    )
    .filter(({ date }) => date >= from && date < until);
}

/** Judul bulan Hijriah yang tercakup, mis. "Rajab – Syakban 1448 H". */
export function hijriRange(from: string, last: string, months: readonly HijriStart[]) {
  const start = toHijri(from, months);
  const end = toHijri(last, months);
  if (!start || !end) return null;
  if (start.month === end.month) return `${hijriMonthName(start.month)} ${start.year} H`;
  const year = start.year === end.year ? '' : ` ${start.year}`;
  return `${hijriMonthName(start.month)}${year} – ${hijriMonthName(end.month)} ${end.year} H`;
}
