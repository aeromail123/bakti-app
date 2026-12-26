import * as Location from 'expo-location';

export type Position = { latitude: number; longitude: number; accuracy?: number };
export type LocationProblem = 'denied' | 'unavailable';
export type PositionResult = { position: Position } | { problem: LocationProblem };

const TIMEOUT_MS = 25_000;

/** Posisi terbaru dari GPS Android & iOS. `ask: false` tidak pernah memunculkan permintaan izin. */
export async function readPosition({ ask }: { ask: boolean }): Promise<PositionResult> {
  try {
    const permission = await (ask ? Location.requestForegroundPermissionsAsync() : Location.getForegroundPermissionsAsync());
    if (!permission.granted) return { problem: 'denied' };
    const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS));
    const { coords } = await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }), timeout]);
    return { position: { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy ?? undefined } };
  } catch {
    return { problem: 'unavailable' };
  }
}
