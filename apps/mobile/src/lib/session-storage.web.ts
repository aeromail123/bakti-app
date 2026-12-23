/**
 * Penyimpanan sesi untuk web/PWA.
 * - "Ingat saya" aktif     -> localStorage (tetap masuk setelah browser ditutup)
 * - "Ingat saya" tidak aktif -> sessionStorage (hilang saat tab ditutup; cocok untuk perangkat bersama)
 * Yang disimpan hanya token sesi, tidak pernah password.
 */
const TAB_ONLY_FLAG = 'bakti-session-tab-only';

// Kode verifikasi PKCE harus terbaca di tab baru yang dibuka dari email.
const isPkceVerifier = (key: string) => key.endsWith('-code-verifier');

export const sessionStorageAdapter = {
  async getItem(key: string) {
    return window.sessionStorage.getItem(key) ?? window.localStorage.getItem(key);
  },
  async setItem(key: string, value: string) {
    const tabOnly = window.sessionStorage.getItem(TAB_ONLY_FLAG) === '1' && !isPkceVerifier(key);
    const [target, other] = tabOnly
      ? [window.sessionStorage, window.localStorage]
      : [window.localStorage, window.sessionStorage];
    target.setItem(key, value);
    other.removeItem(key);
  },
  async removeItem(key: string) {
    window.sessionStorage.removeItem(key);
    window.localStorage.removeItem(key);
  },
};

export const canChooseRememberMe = true;
export function setRememberMe(remember: boolean) {
  if (remember) window.sessionStorage.removeItem(TAB_ONLY_FLAG);
  else window.sessionStorage.setItem(TAB_ONLY_FLAG, '1');
}
