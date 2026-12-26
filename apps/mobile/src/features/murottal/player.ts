import { useSyncExternalStore } from 'react';

import { surahOf, type AyahRef } from '@/features/quran/surahs';

import { createAudioEngine, type AudioEngine } from './audio-engine';
import { audioUrl, findQari, firstAyah, type QariKey } from './qaris';
import { afterAyah, type RepeatMode } from './queue';

export type PlayerState = {
  /** Null bila belum ada yang diputar. Ayat 0 berarti basmalah pembuka. */
  current: AyahRef | null;
  status: 'loading' | 'playing' | 'paused' | 'error';
  position: number;
  duration: number;
  repeat: RepeatMode;
  /** Nomor surah yang diputar setelah surah ini. */
  queue: readonly number[];
  qari: QariKey;
};

let state: PlayerState = { current: null, status: 'paused', position: 0, duration: 0, repeat: 'off', queue: [], qari: findQari(null).value };
const listeners = new Set<() => void>();
const update = (changes: Partial<PlayerState>) => {
  state = { ...state, ...changes };
  listeners.forEach((listener) => listener());
};

// Pemutar hidup di luar layar agar bacaan tidak terputus saat berpindah halaman.
let engine: AudioEngine | null | undefined;
const getEngine = () =>
  (engine ??= createAudioEngine({
    onPlaying: () => update({ status: 'playing' }),
    onPaused: () => state.current && state.status !== 'error' && update({ status: 'paused' }),
    onWaiting: () => update({ status: 'loading' }),
    onTime: (position, duration) => update({ position, duration }),
    onError: () => state.current && update({ status: 'error' }),
    onEnded: () => advance(),
  }));

const following = () =>
  state.current && afterAyah({ current: state.current, ayahs: surahOf(state.current.surah)?.ayahs ?? 0, repeat: state.repeat, queue: state.queue, firstAyah });

function start(ref: AyahRef) {
  update({ current: ref, status: 'loading', position: 0, duration: 0 });
  const next = following()?.next;
  const qari = findQari(state.qari);
  const player = getEngine();
  if (player) player.play(audioUrl(qari, ref), next ? audioUrl(qari, next) : null);
  else update({ status: 'error' });
}

function advance() {
  const step = following();
  if (!step) return player.stop();
  update({ queue: step.queue });
  start(step.next);
}

export const player = {
  /** Mengganti yang sedang diputar; antrean tetap. */
  playAyah: (ref: AyahRef, qari: QariKey) => (update({ qari }), start(ref)),
  playSurah: (surah: number, qari: QariKey) => player.playAyah({ surah, ayah: firstAyah(surah) }, qari),
  toggle() {
    if (!state.current) return;
    if (state.status === 'playing' || state.status === 'loading') getEngine()?.pause();
    else if (state.status === 'error') start(state.current);
    else getEngine()?.resume();
  },
  /** Pindah satu ayat. Di akhir surah melanjutkan ke antrean. */
  skip(step: 1 | -1) {
    const { current } = state;
    if (!current) return;
    if (step === -1) return start({ ...current, ayah: Math.max(firstAyah(current.surah), current.ayah - 1) });
    const last = surahOf(current.surah)?.ayahs ?? 0;
    if (current.ayah < last) return start({ ...current, ayah: current.ayah + 1 });
    const [surah, ...queue] = state.queue;
    if (surah !== undefined) {
      update({ queue });
      start({ surah, ayah: firstAyah(surah) });
    }
  },
  setRepeat: (repeat: RepeatMode) => update({ repeat }),
  setQari(qari: QariKey) {
    update({ qari });
    if (state.current && state.status !== 'paused') start(state.current);
    else if (state.current) player.stop(); // rekaman qari lama tidak dilanjutkan dengan nama qari baru
  },
  enqueue: (surah: number) => update({ queue: [...state.queue, surah] }),
  dequeue: (index: number) => update({ queue: state.queue.filter((_, i) => i !== index) }),
  stop() {
    engine?.stop();
    update({ current: null, status: 'paused', position: 0, duration: 0 });
  },
  /** Saat keluar dari akun. */
  reset() {
    player.stop();
    update({ queue: [], repeat: 'off' });
  },
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
/** `select` harus mengembalikan nilai yang stabil (bukan objek baru). */
export function usePlayer<T>(select: (state: PlayerState) => T): T {
  const get = () => select(state);
  return useSyncExternalStore(subscribe, get, get);
}
