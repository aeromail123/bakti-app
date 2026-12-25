import { createDeviceStore } from '@/lib/device-store';

/** Sambutan hanya tampil sekali di tiap perangkat. */
export const welcomeStore = createDeviceStore<true>('bakti.welcomed', (raw) => (raw === true ? true : null));
