/** 'ready': bisa bergetar. Selain itu, alasan mengapa tidak bisa. */
export type VibrationSupport = 'ready' | 'browser' | 'apple' | 'computer';

type Device = {
  userAgent: string;
  maxTouchPoints: number;
  /** Browser menyediakan perintah getar. Chrome di laptop juga menyediakannya walau tidak ada motornya. */
  hasApi: boolean;
  /** Alat tunjuk utamanya jari, bukan mouse atau touchpad. */
  touchFirst: boolean;
};

export function vibrationSupport({ userAgent, maxTouchPoints, hasApi, touchFirst }: Device): VibrationSupport {
  // iPad memperkenalkan diri sebagai Mac, tetapi Mac tidak punya layar sentuh.
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) return 'apple';
  // Chrome di tablet Android sering memakai identitas komputer, jadi layar sentuhnya ikut diperiksa.
  if (/Android/.test(userAgent) || (/Linux/.test(userAgent) && touchFirst)) return hasApi ? 'ready' : 'browser';
  return 'computer';
}
