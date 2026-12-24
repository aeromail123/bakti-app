/** Tanggal ditulis pengguna sebagai HH/BB/TTTT dan disimpan sebagai TTTT-BB-HH (ISO). */
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/** Menyisipkan garis miring otomatis: "17051990" -> "17/05/1990". */
export function formatDateInput(text: string) {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

/** Null bila tanggal tidak lengkap atau tidak ada di kalender (mis. 31/02/1990). */
export function parseDateInput(text: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) return null;
  const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  const exists = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return exists ? `${match[3]}-${match[2]}-${match[1]}` : null;
}

export function ageOn(isoDate: string, today = new Date()) {
  const [year = 0, month = 0, day = 0] = isoDate.split('-').map(Number);
  const hadBirthday = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day);
  return today.getFullYear() - year - (hadBirthday ? 0 : 1);
}

export function formatDateLong(isoDate: string) {
  const [year, month = 1, day] = isoDate.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const two = (value: number) => String(value).padStart(2, '0');
// Perhitungan memakai UTC agar tidak terpengaruh perubahan jam daerah.
const toUtc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const fromUtc = (date: Date) => date.toISOString().slice(0, 10);

/** Tanggal hari ini menurut perangkat pengguna. */
export const todayIso = (now = new Date()) => `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;

export function addDays(iso: string, days: number) {
  const date = toUtc(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return fromUtc(date);
}

/** Pekan dimulai hari Senin. */
export const startOfWeek = (iso: string) => addDays(iso, -((toUtc(iso).getUTCDay() + 6) % 7));
export const startOfMonth = (iso: string) => `${iso.slice(0, 7)}-01`;

export function addMonths(iso: string, months: number) {
  const date = toUtc(startOfMonth(iso));
  date.setUTCMonth(date.getUTCMonth() + months);
  return fromUtc(date);
}

export const dayName = (iso: string) => DAYS[toUtc(iso).getUTCDay()] ?? '';
export const formatMonth = (iso: string) => formatDateLong(iso).split(' ').slice(1).join(' ');
/** Semua tanggal dari `from` sampai sebelum `until`. */
export function dateRange(from: string, until: string) {
  const dates: string[] = [];
  for (let date = from; date < until; date = addDays(date, 1)) dates.push(date);
  return dates;
}

/** YYYY-MM-DD menjadi HH/BB/TTTT untuk kolom isian. */
export const displayDate = (iso: string) => iso.split('-').reverse().join('/');
