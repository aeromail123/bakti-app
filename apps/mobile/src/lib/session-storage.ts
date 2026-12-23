import * as SecureStore from 'expo-secure-store';

/**
 * Penyimpanan sesi untuk Android & iOS memakai Keystore/Keychain.
 * SecureStore dapat menolak nilai di atas ~2 KB, sedangkan sesi Supabase lebih besar,
 * jadi nilainya dipecah menjadi beberapa potong.
 */
const CHUNK_SIZE = 600; // maksimal 3 byte per karakter UTF-16 => < 2 KB

const countKey = (key: string) => `${key}.count`;
const chunkKey = (key: string, index: number) => `${key}.${index}`;

async function chunkCount(key: string) {
  return Number((await SecureStore.getItemAsync(countKey(key))) ?? 0);
}

async function removeItem(key: string) {
  const count = await chunkCount(key);
  await SecureStore.deleteItemAsync(countKey(key));
  for (let i = 0; i < count; i++) await SecureStore.deleteItemAsync(chunkKey(key, i));
}

export const sessionStorageAdapter = {
  async getItem(key: string) {
    const count = await chunkCount(key);
    if (!count) return null;
    const chunks = await Promise.all(
      Array.from({ length: count }, (_, i) => SecureStore.getItemAsync(chunkKey(key, i))),
    );
    return chunks.some((chunk) => chunk === null) ? null : chunks.join('');
  },
  async setItem(key: string, value: string) {
    await removeItem(key);
    const count = Math.ceil(value.length / CHUNK_SIZE);
    for (let i = 0; i < count; i++) {
      await SecureStore.setItemAsync(chunkKey(key, i), value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE));
    }
    await SecureStore.setItemAsync(countKey(key), String(count));
  },
  removeItem,
};

/** Di aplikasi native, sesi selalu tersimpan aman di perangkat, jadi "Ingat saya" tidak ditampilkan. */
export const canChooseRememberMe = false;
export function setRememberMe(_remember: boolean) {}
