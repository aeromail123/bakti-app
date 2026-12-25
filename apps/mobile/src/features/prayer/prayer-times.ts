import { CalculationMethod, CalculationParameters, Coordinates, HighLatitudeRule, Madhab, PolarCircleResolution, PrayerTimes, Rounding } from 'adhan';

export type MethodKey = 'kemenag' | 'mwl' | 'ummalqura' | 'egypt' | 'karachi' | 'singapore' | 'turkey' | 'northamerica';
export type PrayerSettings = { method: MethodKey; asr: 'shafi' | 'hanafi' };
export const DEFAULT_SETTINGS: PrayerSettings = { method: 'kemenag', asr: 'shafi' };

/**
 * Kriteria Kemenag RI: Subuh 20 derajat, Isya 18 derajat, ditambah ihtiyat (waktu hati-hati).
 * Besar ihtiyat dicocokkan dengan jadwal Bimas Islam 2026; lihat prayer-times.test.ts.
 */
function kemenag() {
  const params = new CalculationParameters('Other', 20, 18);
  params.adjustments = { fajr: 2, sunrise: -3, dhuhr: 3, asr: 2, maghrib: 3, isha: 2 };
  params.rounding = Rounding.Up;
  return params;
}

export const METHODS: Record<MethodKey, { label: string; params: () => CalculationParameters }> = {
  kemenag: { label: 'Kemenag RI (Subuh 20°, Isya 18°)', params: kemenag },
  singapore: { label: 'MUIS Singapura (20°, 18°)', params: CalculationMethod.Singapore },
  mwl: { label: 'Liga Muslim Dunia (18°, 17°)', params: CalculationMethod.MuslimWorldLeague },
  ummalqura: { label: 'Umm al-Qura, Makkah', params: CalculationMethod.UmmAlQura },
  egypt: { label: 'Otoritas Survei Mesir (19,5°, 17,5°)', params: CalculationMethod.Egyptian },
  karachi: { label: 'Universitas Karachi (18°, 18°)', params: CalculationMethod.Karachi },
  turkey: { label: 'Diyanet Turki', params: CalculationMethod.Turkey },
  northamerica: { label: 'ISNA Amerika Utara (15°, 15°)', params: CalculationMethod.NorthAmerica },
};

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export const PRAYER_LABELS: Record<PrayerKey, string> = {
  fajr: 'Subuh',
  sunrise: 'Terbit',
  dhuhr: 'Dzuhur',
  asr: 'Ashar',
  maghrib: 'Maghrib',
  isha: 'Isya',
};
const KEYS = Object.keys(PRAYER_LABELS) as PrayerKey[];

export type Place = { latitude: number; longitude: number; timeZone?: string };
/** `time` null bila matahari tidak mencapai sudut itu (dekat kutub). */
export type PrayerTime = { key: PrayerKey; time: Date | null };

/** Jadwal satu tanggal (TTTT-BB-HH) menurut kalender di lokasi tersebut. */
export function prayerTimesOn(date: string, place: Place, settings: PrayerSettings): PrayerTime[] {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  const coordinates = new Coordinates(place.latitude, place.longitude);
  const params = METHODS[settings.method].params();
  params.madhab = settings.asr === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  params.highLatitudeRule = HighLatitudeRule.recommended(coordinates);
  params.polarCircleResolution = PolarCircleResolution.AqrabBalad;
  const times = new PrayerTimes(coordinates, new Date(year, month - 1, day), params);
  return KEYS.map((key) => ({ key, time: Number.isNaN(times[key].getTime()) ? null : times[key] }));
}

/** Tanggal (TTTT-BB-HH) di suatu zona waktu. */
export function dateIn(now: Date, timeZone?: string) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export type NextPrayer = { key: PrayerKey; time: Date; tomorrow: boolean };

/** Waktu shalat berikutnya; setelah Isya berarti Subuh esok hari. Terbit bukan waktu shalat. */
export function nextPrayer(now: Date, place: Place, settings: PrayerSettings): NextPrayer | null {
  for (const tomorrow of [false, true]) {
    const day = new Date(now.getTime() + (tomorrow ? 86_400_000 : 0));
    const found = prayerTimesOn(dateIn(day, place.timeZone), place, settings).find(
      (item) => item.key !== 'sunrise' && item.time !== null && item.time > now,
    );
    if (found?.time) return { key: found.key, time: found.time, tomorrow };
  }
  return null;
}

export function formatTime(time: Date, timeZone?: string) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(time);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '';
  return `${part('hour')}:${part('minute')}`;
}

export function formatCountdown(milliseconds: number) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map((value) => String(value).padStart(2, '0')).join(':');
}

const ZONE_LABELS: Record<string, string> = { 'Asia/Jakarta': 'WIB', 'Asia/Pontianak': 'WIB', 'Asia/Makassar': 'WITA', 'Asia/Jayapura': 'WIT' };
export function zoneLabel(timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  return ZONE_LABELS[timeZone] ?? timeZone.replace(/_/g, ' ');
}
