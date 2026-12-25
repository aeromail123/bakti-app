import type { Access, HeadingProblem, HeadingReading } from './heading';

/** Kolom khusus Safari di iPhone dan iPad. */
type OrientationEvent = DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number };
type OrientationApi = { requestPermission?: () => Promise<'granted' | 'denied' | 'prompt'> };

const api = () => (typeof DeviceOrientationEvent === 'undefined' ? undefined : (DeviceOrientationEvent as unknown as OrientationApi));
const WAIT_MS = 2000; // laptop tidak pernah mengirim bacaan

/**
 * Dipanggil sekali saat halaman dibuka, lalu lagi saat tombol ditekan. Tanpa tombol, Safari menolak dan
 * Chrome menjawab `prompt`, kecuali izin sudah pernah diberikan.
 */
export async function requestAccess(): Promise<Access> {
  try {
    const answer = await api()?.requestPermission?.(); // browser lama tidak punya fungsi ini dan tidak butuh izin
    return answer === 'prompt' ? 'needs-tap' : (answer ?? 'granted');
  } catch {
    return 'needs-tap';
  }
}

function read(event: OrientationEvent): HeadingReading | null {
  const turned = screen.orientation?.angle ?? 0; // layar yang diputar menggeser arah "atas"
  if (typeof event.webkitCompassHeading === 'number') {
    const error = event.webkitCompassAccuracy ?? -1; // derajat; negatif berarti belum dikalibrasi
    const accuracy = error < 0 || error > 25 ? 'low' : error > 15 ? 'medium' : 'high';
    return { degrees: event.webkitCompassHeading + turned, isTrue: false, accuracy };
  }
  // Tanpa `absolute`, alpha dihitung dari arah awal perangkat, bukan dari utara, jadi tidak boleh dipakai.
  if (!event.absolute || event.alpha === null) return null;
  return { degrees: 360 - event.alpha + turned, isTrue: false, accuracy: null };
}

export function watchHeading(onReading: (reading: HeadingReading) => void, onProblem: (problem: HeadingProblem) => void) {
  let received = false;
  const listen = (event: Event) => {
    const reading = read(event as OrientationEvent);
    if (!reading) return;
    received = true;
    onReading(reading);
  };
  const names = ['deviceorientationabsolute', 'deviceorientation'] as const;
  names.forEach((name) => window.addEventListener(name, listen));
  const timer = setTimeout(() => !received && onProblem('unavailable'), WAIT_MS);
  return () => {
    clearTimeout(timer);
    names.forEach((name) => window.removeEventListener(name, listen));
  };
}
