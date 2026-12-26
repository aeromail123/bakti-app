import type { AudioEngine, EngineEvents } from './audio-engine';

/**
 * Satu elemen audio dipakai untuk semua ayat. Safari di iPhone hanya mengizinkan elemen yang pernah
 * diputar lewat sentuhan, jadi membuat elemen baru untuk tiap ayat akan menghentikan putaran.
 */
export function createAudioEngine(events: EngineEvents): AudioEngine | null {
  if (typeof Audio === 'undefined') return null; // saat halaman dirender di server
  const audio = new Audio();
  const upcoming = new Audio();
  upcoming.preload = 'auto';

  const start = () => {
    audio.play().catch((error: unknown) => {
      const name = error instanceof DOMException ? error.name : '';
      if (name === 'NotAllowedError') events.onPaused(); // browser meminta sentuhan pengguna
      else if (name !== 'AbortError') events.onError(); // AbortError: diganti ayat lain sebelum sempat diputar
    });
  };
  audio.addEventListener('playing', events.onPlaying);
  audio.addEventListener('waiting', events.onWaiting);
  // Akhir ayat juga memicu "pause"; itu bukan jeda dari pengguna.
  audio.addEventListener('pause', () => !audio.ended && events.onPaused());
  audio.addEventListener('timeupdate', () => events.onTime(audio.currentTime, Number.isFinite(audio.duration) ? audio.duration : 0));
  audio.addEventListener('ended', events.onEnded);
  audio.addEventListener('error', () => audio.getAttribute('src') && events.onError());

  return {
    play(url, next) {
      audio.src = url;
      start();
      if (next) upcoming.src = next;
    },
    resume: start,
    pause: () => audio.pause(),
    stop() {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    },
  };
}
