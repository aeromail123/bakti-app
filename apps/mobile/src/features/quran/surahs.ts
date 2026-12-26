export type Surah = { number: number; name: string; arabic: string; ayahs: number };
export type AyahRef = { surah: number; ayah: number };

// Nama Latin mengikuti ejaan yang lazim di Indonesia; jumlah ayat mengikuti hitungan Kufah (6.236).
const DATA: readonly [name: string, arabic: string, ayahs: number][] = [
  ['Al-Fatihah', 'الفاتحة', 7],
  ['Al-Baqarah', 'البقرة', 286],
  ["Ali 'Imran", 'آل عمران', 200],
  ["An-Nisa'", 'النساء', 176],
  ["Al-Ma'idah", 'المائدة', 120],
  ["Al-An'am", 'الأنعام', 165],
  ["Al-A'raf", 'الأعراف', 206],
  ['Al-Anfal', 'الأنفال', 75],
  ['At-Taubah', 'التوبة', 129],
  ['Yunus', 'يونس', 109],
  ['Hud', 'هود', 123],
  ['Yusuf', 'يوسف', 111],
  ["Ar-Ra'd", 'الرعد', 43],
  ['Ibrahim', 'إبراهيم', 52],
  ['Al-Hijr', 'الحجر', 99],
  ['An-Nahl', 'النحل', 128],
  ["Al-Isra'", 'الإسراء', 111],
  ['Al-Kahf', 'الكهف', 110],
  ['Maryam', 'مريم', 98],
  ['Taha', 'طه', 135],
  ["Al-Anbiya'", 'الأنبياء', 112],
  ['Al-Hajj', 'الحج', 78],
  ["Al-Mu'minun", 'المؤمنون', 118],
  ['An-Nur', 'النور', 64],
  ['Al-Furqan', 'الفرقان', 77],
  ["Asy-Syu'ara'", 'الشعراء', 227],
  ['An-Naml', 'النمل', 93],
  ['Al-Qasas', 'القصص', 88],
  ["Al-'Ankabut", 'العنكبوت', 69],
  ['Ar-Rum', 'الروم', 60],
  ['Luqman', 'لقمان', 34],
  ['As-Sajdah', 'السجدة', 30],
  ['Al-Ahzab', 'الأحزاب', 73],
  ["Saba'", 'سبأ', 54],
  ['Fatir', 'فاطر', 45],
  ['Yasin', 'يس', 83],
  ['As-Saffat', 'الصافات', 182],
  ['Sad', 'ص', 88],
  ['Az-Zumar', 'الزمر', 75],
  ['Gafir', 'غافر', 85],
  ['Fussilat', 'فصلت', 54],
  ['Asy-Syura', 'الشورى', 53],
  ['Az-Zukhruf', 'الزخرف', 89],
  ['Ad-Dukhan', 'الدخان', 59],
  ['Al-Jasiyah', 'الجاثية', 37],
  ['Al-Ahqaf', 'الأحقاف', 35],
  ['Muhammad', 'محمد', 38],
  ['Al-Fath', 'الفتح', 29],
  ['Al-Hujurat', 'الحجرات', 18],
  ['Qaf', 'ق', 45],
  ['Az-Zariyat', 'الذاريات', 60],
  ['At-Tur', 'الطور', 49],
  ['An-Najm', 'النجم', 62],
  ['Al-Qamar', 'القمر', 55],
  ['Ar-Rahman', 'الرحمن', 78],
  ["Al-Waqi'ah", 'الواقعة', 96],
  ['Al-Hadid', 'الحديد', 29],
  ['Al-Mujadalah', 'المجادلة', 22],
  ['Al-Hasyr', 'الحشر', 24],
  ['Al-Mumtahanah', 'الممتحنة', 13],
  ['As-Saff', 'الصف', 14],
  ["Al-Jumu'ah", 'الجمعة', 11],
  ['Al-Munafiqun', 'المنافقون', 11],
  ['At-Tagabun', 'التغابن', 18],
  ['At-Talaq', 'الطلاق', 12],
  ['At-Tahrim', 'التحريم', 12],
  ['Al-Mulk', 'الملك', 30],
  ['Al-Qalam', 'القلم', 52],
  ['Al-Haqqah', 'الحاقة', 52],
  ["Al-Ma'arij", 'المعارج', 44],
  ['Nuh', 'نوح', 28],
  ['Al-Jinn', 'الجن', 28],
  ['Al-Muzzammil', 'المزمل', 20],
  ['Al-Muddassir', 'المدثر', 56],
  ['Al-Qiyamah', 'القيامة', 40],
  ['Al-Insan', 'الإنسان', 31],
  ['Al-Mursalat', 'المرسلات', 50],
  ["An-Naba'", 'النبأ', 40],
  ["An-Nazi'at", 'النازعات', 46],
  ["'Abasa", 'عبس', 42],
  ['At-Takwir', 'التكوير', 29],
  ['Al-Infitar', 'الانفطار', 19],
  ['Al-Mutaffifin', 'المطففين', 36],
  ['Al-Insyiqaq', 'الانشقاق', 25],
  ['Al-Buruj', 'البروج', 22],
  ['At-Tariq', 'الطارق', 17],
  ["Al-A'la", 'الأعلى', 19],
  ['Al-Gasyiyah', 'الغاشية', 26],
  ['Al-Fajr', 'الفجر', 30],
  ['Al-Balad', 'البلد', 20],
  ['Asy-Syams', 'الشمس', 15],
  ['Al-Lail', 'الليل', 21],
  ['Ad-Duha', 'الضحى', 11],
  ['Asy-Syarh', 'الشرح', 8],
  ['At-Tin', 'التين', 8],
  ["Al-'Alaq", 'العلق', 19],
  ['Al-Qadr', 'القدر', 5],
  ['Al-Bayyinah', 'البينة', 8],
  ['Az-Zalzalah', 'الزلزلة', 8],
  ["Al-'Adiyat", 'العاديات', 11],
  ["Al-Qari'ah", 'القارعة', 11],
  ['At-Takasur', 'التكاثر', 8],
  ["Al-'Asr", 'العصر', 3],
  ['Al-Humazah', 'الهمزة', 9],
  ['Al-Fil', 'الفيل', 5],
  ['Quraisy', 'قريش', 4],
  ["Al-Ma'un", 'الماعون', 7],
  ['Al-Kausar', 'الكوثر', 3],
  ['Al-Kafirun', 'الكافرون', 6],
  ['An-Nasr', 'النصر', 3],
  ['Al-Lahab', 'المسد', 5],
  ['Al-Ikhlas', 'الإخلاص', 4],
  ['Al-Falaq', 'الفلق', 5],
  ['An-Nas', 'الناس', 6],
];
export const SURAHS: readonly Surah[] = DATA.map(([name, arabic, ayahs], index) => ({ number: index + 1, name, arabic, ayahs }));

/** Ayat pertama tiap juz menurut Mushaf Madinah, dihitung dari Al-Fatihah 1. */
const JUZ_STARTS = [1, 149, 260, 386, 517, 641, 751, 900, 1042, 1201, 1328, 1479, 1649, 1803, 2030, 2215, 2484, 2674, 2876, 3215, 3386, 3564, 3733, 4090, 4265, 4511, 4706, 5105, 5242, 5673];

export const surahOf = (number: number) => SURAHS[number - 1] ?? null;

/** Nomor urut ayat 1 sampai 6236. */
export const globalAyah = ({ surah, ayah }: AyahRef) => SURAHS.slice(0, surah - 1).reduce((sum, item) => sum + item.ayahs, 0) + ayah;

export function fromGlobalAyah(value: number): AyahRef {
  let ayah = value;
  for (const surah of SURAHS) {
    if (ayah <= surah.ayahs) return { surah: surah.number, ayah };
    ayah -= surah.ayahs;
  }
  return { surah: 114, ayah: 6 };
}

export const JUZ: readonly (AyahRef & { juz: number })[] = JUZ_STARTS.map((start, index) => ({ juz: index + 1, ...fromGlobalAyah(start) }));

/** "Al-Mulk 1" atau "Al-Mulk 1–5". */
export function refLabel(surah: number, from: number, to = from) {
  return `${surahOf(surah)?.name ?? ''} ${from === to ? from : `${from}–${to}`}`;
}

const simplify = (text: string) => text.toLowerCase().replace(/^(al|an|ar|as|asy|at|ad|az)-/, '').replace(/[^a-z0-9]/g, '');

/** Mencari dengan nama atau nomor. Tanda petik, strip, dan awalan "Al-" boleh diabaikan. */
export function searchSurahs(query: string) {
  const text = simplify(query.trim());
  if (!text) return SURAHS;
  return SURAHS.filter((surah) => String(surah.number) === text || simplify(surah.name).includes(text) || surah.name.toLowerCase().replace(/[^a-z]/g, '').includes(text));
}

/** Surah 1 basmalahnya ayat pertama; surah 9 tanpa basmalah. */
export const hasBasmalah = (surah: number) => surah !== 1 && surah !== 9;

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
/** Penanda akhir ayat dengan angka Arab. */
export const ayahMark = (ayah: number) => `\u06dd${[...String(ayah)].map((digit) => ARABIC_DIGITS[Number(digit)]).join('')}`;
