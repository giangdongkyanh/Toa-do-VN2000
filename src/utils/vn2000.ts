import proj4 from 'proj4';

export type ZoneWidth = 3 | 6;

export interface Vn2000Point {
  /** Northing (Bắc), meters — Vietnamese surveying convention (7 digits in Vietnam, ~900,000–2,600,000) */
  x: number;
  /** Easting (Đông), meters — Vietnamese surveying convention (6 digits, centered at 500,000) */
  y: number;
}

export interface Wgs84Point {
  lat: number;
  lng: number;
}

// Official 7-parameter Helmert transformation from VN-2000 to WGS-84
// (Decision 05/2007/QĐ-BTNMT, EPSG:6960)
const VN2000_TOWGS84 =
  '-191.90441429,-39.30318279,-111.45032835,-0.00928836,0.01975479,-0.00427372,0.252906278';

const WGS84_PROJ = '+proj=longlat +datum=WGS84 +no_defs';

function buildVn2000Proj(lon0: number, zone: ZoneWidth): string {
  const scaleFactor = zone === 3 ? 0.9999 : 0.9996;
  return `+proj=tmerc +lat_0=0 +lon_0=${lon0} +k=${scaleFactor} +x_0=500000 +y_0=0 +ellps=WGS84 +towgs84=${VN2000_TOWGS84} +units=m +no_defs`;
}

/**
 * Convert WGS-84 (lat, lng) to VN-2000 (X = Northing, Y = Easting).
 */
export function wgs84ToVn2000(
  lat: number,
  lng: number,
  lon0: number,
  zone: ZoneWidth
): Vn2000Point {
  const [easting, northing] = proj4(WGS84_PROJ, buildVn2000Proj(lon0, zone), [lng, lat]);
  return { x: northing, y: easting };
}

/**
 * Convert VN-2000 (X = Northing, Y = Easting) to WGS-84 (lat, lng).
 */
export function vn2000ToWgs84(
  x: number,
  y: number,
  lon0: number,
  zone: ZoneWidth
): Wgs84Point | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  try {
    const [lng, lat] = proj4(buildVn2000Proj(lon0, zone), WGS84_PROJ, [y, x]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (lat < -85 || lat > 85 || lng < -180 || lng > 180) return null;
    return { lat, lng };
  } catch {
    return null;
  }
}

/**
 * Format a VN-2000 meter coordinate cleanly with 2 decimal places.
 */
export function formatVn2000(value: number): string {
  return value.toFixed(2);
}

/**
 * Format WGS-84 decimal degrees with 6 decimal places (~0.11 m precision).
 */
export function formatWgs84(lat: number, lng: number): string {
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
}

/**
 * Parse a user-typed numeric string accepting comma or dot decimals and optional spaces.
 */
export function parseNumberInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

/**
 * Parse a pasted pair of coordinates such as "2326346.73, 588589.02" or "2326346.73 588589.02".
 */
export function splitPastedPair(raw: string): [string, string] | null {
  const trimmed = raw.trim();
  const byTabOrSemi = trimmed.split(/[\t;]+/).map((s) => s.trim()).filter(Boolean);
  if (byTabOrSemi.length === 2) {
    return [byTabOrSemi[0], byTabOrSemi[1]];
  }
  const byCommaSpace = trimmed.split(/,\s+/).map((s) => s.trim()).filter(Boolean);
  if (byCommaSpace.length === 2) {
    return [byCommaSpace[0], byCommaSpace[1]];
  }
  const byWhitespace = trimmed.split(/\s+/).filter(Boolean);
  if (byWhitespace.length === 2) {
    return [byWhitespace[0], byWhitespace[1]];
  }
  return null;
}

/**
 * Detect whether a Vietnam coordinate pair was likely entered with X and Y swapped.
 */
export function looksSwapped(x: number, y: number): boolean {
  return x >= 100000 && x <= 850000 && y >= 850000 && y <= 2700000;
}

/**
 * Check if WGS-84 coordinates are reasonably within/near Vietnam territory.
 */
export function isNearVietnam(lat: number, lng: number): boolean {
  return lat >= 6.5 && lat <= 24.5 && lng >= 100.5 && lng <= 118.0;
}
