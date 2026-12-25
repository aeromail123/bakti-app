/** Penyimpanan kecil di browser. Bisa ditolak browser (mode privat), jadi kegagalan diabaikan. */
export const deviceStorage = {
  async getItem(key: string) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  async setItem(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
  async removeItem(key: string) {
    try {
      localStorage.removeItem(key);
    } catch {}
  },
};
