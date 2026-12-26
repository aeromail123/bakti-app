import * as Location from 'expo-location';

import type { Access, HeadingProblem, HeadingReading } from './heading';

/** Kompas Android & iOS. Izin lokasi sudah diminta saat lokasi diatur. */
export const requestAccess = async (): Promise<Access> => 'granted';

const ACCURACY = [null, 'low', 'medium', 'high'] as const; // skala expo-location: 0 (belum dikalibrasi) sampai 3

export function watchHeading(onReading: (reading: HeadingReading) => void, onProblem: (problem: HeadingProblem) => void) {
  let stopped = false;
  let subscription: Location.LocationSubscription | null = null;
  Location.watchHeadingAsync(({ trueHeading, magHeading, accuracy }) => {
    const isTrue = trueHeading >= 0; // -1 bila utara sejati belum diketahui
    onReading({ degrees: isTrue ? trueHeading : magHeading, isTrue, accuracy: accuracy === 0 ? 'low' : (ACCURACY[accuracy] ?? null) });
  }).then(
    (result) => {
      subscription = result;
      if (stopped) result.remove();
    },
    () => !stopped && onProblem('unavailable'),
  );
  return () => {
    stopped = true;
    subscription?.remove();
  };
}
