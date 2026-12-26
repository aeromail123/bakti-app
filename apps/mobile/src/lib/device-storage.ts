import { sessionStorageAdapter } from './session-storage';

/** Penyimpanan kecil di perangkat (Android & iOS). Tidak pernah dikirim ke server. */
export const deviceStorage = sessionStorageAdapter;
