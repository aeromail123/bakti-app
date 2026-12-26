import type { Position, PositionResult } from './position';

/**
 * expo-location versi web sengaja tidak dipakai: ia menerima posisi lama yang tersimpan di browser tanpa batas umur
 * dan tidak meminta GPS berketelitian tinggi, sehingga lokasi bisa meleset jauh.
 */
const GOOD_ENOUGH_M = 50;
const SETTLE_MS = 8_000; // bacaan pertama sering berasal dari menara seluler; GPS menyusul beberapa detik kemudian
const TIMEOUT_MS = 25_000;

async function mayRead() {
  try {
    return (await navigator.permissions.query({ name: 'geolocation' })).state === 'granted';
  } catch {
    return false; // browser tidak bisa menjawab: jangan mengambil risiko memunculkan permintaan izin
  }
}

/** Posisi terbaru dari browser: menunggu bacaan yang teliti, atau yang terbaik dalam beberapa detik. */
export async function readPosition({ ask }: { ask: boolean }): Promise<PositionResult> {
  if (!('geolocation' in navigator)) return { problem: 'unavailable' };
  if (!ask && !(await mayRead())) return { problem: 'denied' };

  return new Promise((resolve) => {
    let best: Position | null = null;
    let settle: ReturnType<typeof setTimeout> | undefined;
    const finish = (result: PositionResult) => {
      clearTimeout(settle);
      navigator.geolocation.clearWatch(watch);
      resolve(result);
    };
    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (!best || coords.accuracy < (best.accuracy ?? Infinity)) {
          best = { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy };
        }
        const position = best;
        if ((position.accuracy ?? Infinity) <= GOOD_ENOUGH_M) finish({ position });
        else settle ??= setTimeout(() => finish({ position: best ?? position }), SETTLE_MS);
      },
      (error) => finish(best ? { position: best } : { problem: error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable' }),
      { enableHighAccuracy: true, maximumAge: 0, timeout: TIMEOUT_MS },
    );
  });
}
