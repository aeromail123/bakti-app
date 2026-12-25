import geomagnetism from 'geomagnetism';

export const KAABA = { latitude: 21.4225, longitude: 39.8262 };
const EARTH_RADIUS_KM = 6371;
type Point = { latitude: number; longitude: number };

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;
export const normalizeAngle = (degrees: number) => ((degrees % 360) + 360) % 360;
/** Selisih terpendek dari `from` ke `to`: positif berarti putar ke kanan. */
export const angleDifference = (from: number, to: number) => ((normalizeAngle(to - from) + 180) % 360) - 180;

/** Arah awal lingkaran besar (jalur terpendek di permukaan bumi), dalam derajat dari utara sejati searah jarum jam. */
export function bearing(from: Point, to: Point) {
  const [a, b, delta] = [toRadians(from.latitude), toRadians(to.latitude), toRadians(to.longitude - from.longitude)];
  return normalizeAngle(toDegrees(Math.atan2(Math.sin(delta) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(delta))));
}

export function distanceKm(from: Point, to: Point) {
  const [a, b] = [toRadians(from.latitude), toRadians(to.latitude)];
  const h = Math.sin((b - a) / 2) ** 2 + Math.cos(a) * Math.cos(b) * Math.sin(toRadians(to.longitude - from.longitude) / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export const qiblaBearing = (from: Point) => bearing(from, KAABA);

/** Selisih utara magnet (yang dibaca kompas) dan utara sejati, dari World Magnetic Model. */
export const magneticDeclination = ({ latitude, longitude }: Point, date = new Date()) =>
  geomagnetism.model(date, { allowOutOfBoundsModel: true }).point([latitude, longitude]).decl;

const COMPASS = ['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut'];
export const compassName = (degrees: number) => COMPASS[Math.round(normalizeAngle(degrees) / 45) % 8] ?? '';
