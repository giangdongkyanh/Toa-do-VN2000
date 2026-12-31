export interface GeoPositionResult {
  lat: number;
  lng: number;
  accuracy?: number;
}

export type GeoErrorCode = 'unsupported' | 'denied' | 'timeout' | 'unavailable';

export class GeoLocationError extends Error {
  code: GeoErrorCode;

  constructor(code: GeoErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

interface NativeCapacitorGlobal {
  isNativePlatform?: () => boolean;
}

function isNativeCapacitor(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as Window & { Capacitor?: NativeCapacitorGlobal }).Capacitor;
  return Boolean(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
}

function readBrowserPosition(options: PositionOptions): Promise<GeoPositionResult> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new GeoLocationError('unsupported', 'Thiết bị không hỗ trợ định vị GPS.'));
      return;
    }

    let settled = false;
    const hardTimeoutMs = (options.timeout ?? 12000) + 1500;
    const guardTimer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new GeoLocationError('timeout', 'Không lấy được tín hiệu GPS, vui lòng thử lại.'));
    }, hardTimeoutMs);

    const finishResolve = (pos: GeoPositionResult) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(guardTimer);
      resolve(pos);
    };

    const finishReject = (err: GeoLocationError) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(guardTimer);
      reject(err);
    };

    try {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          try {
            const coords = position?.coords;
            const lat = Number(coords?.latitude);
            const lng = Number(coords?.longitude);
            const rawAccuracy = coords?.accuracy;
            const accuracy =
              typeof rawAccuracy === 'number' && Number.isFinite(rawAccuracy)
                ? rawAccuracy
                : undefined;

            if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
              finishReject(new GeoLocationError('unavailable', 'Dữ liệu tọa độ GPS không hợp lệ.'));
              return;
            }
            finishResolve({ lat, lng, accuracy });
          } catch {
            finishReject(new GeoLocationError('unavailable', 'Không đọc được dữ liệu vị trí.'));
          }
        },
        (error) => {
          if (error?.code === 1) {
            finishReject(
              new GeoLocationError('denied', 'Vui lòng cấp quyền vị trí để xem tọa độ hiện tại.')
            );
          } else if (error?.code === 3) {
            finishReject(
              new GeoLocationError('timeout', 'Không lấy được tín hiệu GPS, vui lòng thử lại.')
            );
          } else {
            finishReject(
              new GeoLocationError('unavailable', 'Không thể xác định vị trí hiện tại.')
            );
          }
        },
        options
      );
    } catch {
      finishReject(
        new GeoLocationError(
          'unavailable',
          'Trình duyệt chặn định vị GPS. Hãy chạm trực tiếp lên bản đồ để lấy tọa độ.'
        )
      );
    }
  });
}

export async function getCurrentLocation(): Promise<GeoPositionResult> {
  if (isNativeCapacitor()) {
    try {
      const { Geolocation } = await import('@capacitor/geolocation');
      const perm = await Geolocation.checkPermissions();
      if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
        const requested = await Geolocation.requestPermissions();
        if (requested.location !== 'granted' && requested.coarseLocation !== 'granted') {
          throw new GeoLocationError('denied', 'Vui lòng cấp quyền vị trí để xem tọa độ hiện tại.');
        }
      }

      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 10000,
      });

      const lat = Number(position.coords.latitude);
      const lng = Number(position.coords.longitude);
      const accuracy = Number.isFinite(position.coords.accuracy)
        ? position.coords.accuracy
        : undefined;

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        throw new GeoLocationError('unavailable', 'Không thể xác định vị trí hiện tại.');
      }

      return { lat, lng, accuracy };
    } catch (err) {
      if (err instanceof GeoLocationError) throw err;
      throw new GeoLocationError(
        'unavailable',
        'Không thể lấy tín hiệu GPS, hãy bật định vị và thử lại.'
      );
    }
  }

  try {
    return await readBrowserPosition({
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 10000,
    });
  } catch (err) {
    if (err instanceof GeoLocationError && (err.code === 'denied' || err.code === 'unsupported')) {
      throw err;
    }
    // Retry once with standard network accuracy if high-accuracy GPS fails in browser
    return readBrowserPosition({
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 60000,
    });
  }
}
