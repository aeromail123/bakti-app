import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { SavedLocation } from '@/features/location/location-store';

import type { Accuracy, HeadingProblem } from './heading';
import { requestAccess, watchHeading } from './heading-source';
import { angleDifference, magneticDeclination, normalizeAngle } from './qibla';

export type HeadingState =
  | { status: 'waiting' | 'needs-tap' | HeadingProblem }
  | { status: 'active'; /** Derajat dari utara sejati. */ heading: number; accuracy: Accuracy | null };

const SMOOTHING = 0.25; // meredam getaran jarum tanpa membuatnya terasa lambat
const FRAME_MS = 50;

/** Arah hadap perangkat terhadap utara sejati, sudah dikoreksi deklinasi magnetik di lokasi pengguna. */
export function useHeading({ latitude, longitude }: Pick<SavedLocation, 'latitude' | 'longitude'>) {
  const [state, setState] = useState<HeadingState>({ status: 'waiting' });
  const [allowed, setAllowed] = useState(false);
  const declination = useMemo(() => magneticDeclination({ latitude, longitude }), [latitude, longitude]);
  const smooth = useRef<number | null>(null);

  useEffect(() => {
    if (!allowed) return;
    let last = 0;
    smooth.current = null;
    return watchHeading(
      ({ degrees, isTrue, accuracy }) => {
        const target = isTrue ? degrees : degrees + declination;
        const previous = smooth.current ?? target;
        smooth.current = normalizeAngle(previous + angleDifference(previous, target) * SMOOTHING);
        const now = Date.now();
        if (now - last < FRAME_MS) return;
        last = now;
        setState({ status: 'active', heading: smooth.current, accuracy });
      },
      (status) => setState({ status }),
    );
  }, [allowed, declination]);

  const start = useCallback(async () => {
    const access = await requestAccess();
    setState({ status: access === 'granted' ? 'waiting' : access });
    setAllowed(access === 'granted');
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state diisi setelah browser menjawab
    void start();
  }, [start]);

  return { state, start };
}
