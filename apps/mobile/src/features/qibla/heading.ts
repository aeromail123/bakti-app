/** Bacaan kompas perangkat, dalam derajat dari utara magnet (atau utara sejati bila `isTrue`). */
export type HeadingReading = { degrees: number; isTrue: boolean; /** Null bila perangkat tidak melaporkannya. */ accuracy: Accuracy | null };
export type Accuracy = 'high' | 'medium' | 'low';
/** `needs-tap`: browser hanya mau meminta izin setelah pengguna menekan tombol. */
export type Access = 'granted' | 'denied' | 'needs-tap';
export type HeadingProblem = 'denied' | 'unavailable';
