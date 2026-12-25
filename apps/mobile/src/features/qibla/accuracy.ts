import type { HeadingState } from './use-heading';

const LEVELS = { high: 'Tinggi', medium: 'Sedang', low: 'Rendah, perlu dikalibrasi' } as const;

/** Keterangan jujur: akurasi hanya disebut bila perangkat melaporkannya. */
export function describeCompass(state: HeadingState) {
  switch (state.status) {
    case 'waiting':
      return 'Mencari sensor kompas…';
    case 'needs-tap':
      return 'Kompas belum diaktifkan';
    case 'denied':
      return 'Izin sensor gerak ditolak';
    case 'unavailable':
      return 'Perangkat ini tidak punya sensor kompas';
    case 'active':
      return state.accuracy ? `Akurasi kompas: ${LEVELS[state.accuracy]}` : 'Kompas aktif. Akurasinya tidak dilaporkan perangkat';
  }
}
