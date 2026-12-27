export type EngineEvents = {
  onPlaying: () => void;
  onPaused: () => void;
  onWaiting: () => void;
  onTime: (position: number, duration: number) => void;
  onEnded: () => void;
  onError: () => void;
};
export type AudioEngine = {
  /** Memuat lalu memutar. `next` diunduh lebih dulu agar jeda antar ayat pendek. */
  play: (url: string, next: string | null) => void;
  resume: () => void;
  pause: () => void;
  stop: () => void;
};

/** Pemutaran di aplikasi Android/iOS belum dibuat; versi web ada di audio-engine.web.ts. */
export const createAudioEngine = (_events: EngineEvents): AudioEngine | null => null;
