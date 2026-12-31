import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import {
  Check,
  ChevronDown,
  Copy,
  Crosshair,
  Info,
  Loader2,
  LocateFixed,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import {
  MapView,
  type CameraTarget,
  type MapLayerType,
  type MapViewHandle,
  type SelectedPoint,
  type UserLocation,
} from './components/MapView';
import { AboutSheet } from './components/AboutSheet';
import { CoordInputSheet } from './components/CoordInputSheet';
import { ProvinceSheet } from './components/ProvinceSheet';
import { DEFAULT_PROVINCE, VIETNAM_PROVINCES, type ProvinceMeridian } from './data/provinces';
import {
  formatVn2000,
  formatWgs84,
  isNearVietnam,
  vn2000ToWgs84,
  wgs84ToVn2000,
  type ZoneWidth,
} from './utils/vn2000';

const STORAGE_PROVINCE_KEY = 'vn2000_province_id';
const STORAGE_ZONE_KEY = 'vn2000_zone_width';
const STORAGE_LAYER_KEY = 'vn2000_map_layer';

function loadSavedProvince(): ProvinceMeridian {
  try {
    const savedId = localStorage.getItem(STORAGE_PROVINCE_KEY);
    if (savedId) {
      const found = VIETNAM_PROVINCES.find((item) => item.id === savedId);
      if (found) return found;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_PROVINCE;
}

function loadSavedZone(): ZoneWidth {
  try {
    const saved = localStorage.getItem(STORAGE_ZONE_KEY);
    if (saved === '6') return 6;
  } catch {
    // Ignore storage access errors
  }
  return 3;
}

function loadSavedLayer(): MapLayerType {
  try {
    const saved = localStorage.getItem(STORAGE_LAYER_KEY);
    if (saved === 'satellite') return 'satellite';
  } catch {
    // Ignore storage access errors
  }
  return 'default';
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to textarea copy
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function App() {
  const mapRef = useRef<MapViewHandle | null>(null);
  const cameraSeqRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  const [layer, setLayer] = useState<MapLayerType>(loadSavedLayer);
  const [province, setProvince] = useState<ProvinceMeridian>(loadSavedProvince);
  const [zone, setZone] = useState<ZoneWidth>(loadSavedZone);
  const [selectedPoint, setSelectedPoint] = useState<SelectedPoint | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [cameraTarget, setCameraTarget] = useState<CameraTarget | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const [inputOpen, setInputOpen] = useState(false);
  const [provinceOpen, setProvinceOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [returnToInput, setReturnToInput] = useState(false);

  const [copiedVn, setCopiedVn] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const vn2000 = useMemo(() => {
    if (!selectedPoint) return null;
    return wgs84ToVn2000(selectedPoint.lat, selectedPoint.lng, province.lon0, zone);
  }, [selectedPoint, province.lon0, zone]);

  const handleLayerChange = (next: MapLayerType) => {
    setLayer(next);
    try {
      localStorage.setItem(STORAGE_LAYER_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  };

  const handleSelectProvince = (next: ProvinceMeridian) => {
    setProvince(next);
    try {
      localStorage.setItem(STORAGE_PROVINCE_KEY, next.id);
    } catch {
      // Ignore storage access errors
    }
    setProvinceOpen(false);
    if (returnToInput) {
      setReturnToInput(false);
      setInputOpen(true);
    }
  };

  const handleChangeZone = (next: ZoneWidth) => {
    setZone(next);
    try {
      localStorage.setItem(STORAGE_ZONE_KEY, String(next));
    } catch {
      // Ignore storage access errors
    }
  };

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setSelectedPoint({ lat, lng, source: 'map' });
    setCopiedVn(false);
  }, []);

  const applyGpsPosition = (latitude: number, longitude: number, accuracy?: number) => {
    setUserLocation({ lat: latitude, lng: longitude, accuracy });
    setSelectedPoint({ lat: latitude, lng: longitude, source: 'gps', accuracy });
    cameraSeqRef.current += 1;
    setCameraTarget({
      lat: latitude,
      lng: longitude,
      zoom: 17,
      id: cameraSeqRef.current,
    });
    setCopiedVn(false);
    setIsLocating(false);
  };

  const handleLocateMe = async () => {
    setIsLocating(true);

    if (Capacitor.isNativePlatform()) {
      try {
        const perm = await Geolocation.checkPermissions();
        if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
          const requested = await Geolocation.requestPermissions();
          if (requested.location !== 'granted' && requested.coarseLocation !== 'granted') {
            setIsLocating(false);
            showToast('Vui lòng cấp quyền vị trí để xem tọa độ hiện tại.');
            return;
          }
        }
        const position = await Geolocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 10000,
        });
        applyGpsPosition(
          position.coords.latitude,
          position.coords.longitude,
          position.coords.accuracy
        );
      } catch {
        setIsLocating(false);
        showToast('Không thể lấy tín hiệu GPS, hãy bật định vị và thử lại.');
      }
      return;
    }

    if (!('geolocation' in navigator)) {
      setIsLocating(false);
      showToast('Thiết bị không hỗ trợ định vị GPS.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        applyGpsPosition(latitude, longitude, accuracy);
      },
      (error) => {
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          showToast('Vui lòng cấp quyền vị trí để xem tọa độ hiện tại.');
        } else if (error.code === error.TIMEOUT) {
          showToast('Không lấy được tín hiệu GPS, vui lòng thử lại.');
        } else {
          showToast('Không thể xác định vị trí hiện tại.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 10000,
      }
    );
  };

  const handlePlotVn2000 = (x: number, y: number) => {
    const result = vn2000ToWgs84(x, y, province.lon0, zone);
    if (!result) {
      showToast('Tọa độ không hợp lệ.');
      return;
    }

    setInputOpen(false);
    handleLayerChange('satellite');
    setSelectedPoint({ lat: result.lat, lng: result.lng, source: 'input' });
    setCopiedVn(false);
    cameraSeqRef.current += 1;
    setCameraTarget({
      lat: result.lat,
      lng: result.lng,
      zoom: 18,
      id: cameraSeqRef.current,
    });

    if (!isNearVietnam(result.lat, result.lng)) {
      showToast('Điểm nằm ngoài Việt Nam — kiểm tra lại tỉnh hoặc múi chiếu.');
    }
  };

  const handleCopyVn2000 = async () => {
    if (!vn2000) return;
    const text = `${formatVn2000(vn2000.x)}, ${formatVn2000(vn2000.y)}`;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedVn(true);
      showToast('Đã sao chép tọa độ VN-2000.');
      window.setTimeout(() => setCopiedVn(false), 1800);
    } else {
      showToast('Không thể sao chép vào bộ nhớ.');
    }
  };

  const handleCopyWgs84 = async () => {
    if (!selectedPoint) return;
    const text = formatWgs84(selectedPoint.lat, selectedPoint.lng);
    const ok = await copyToClipboard(text);
    if (ok) {
      showToast('Đã sao chép tọa độ WGS-84.');
    }
  };

  const sourceLabel =
    selectedPoint?.source === 'gps'
      ? 'Vị trí hiện tại'
      : selectedPoint?.source === 'input'
        ? 'Điểm VN-2000'
        : 'Điểm đã chọn';

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-slate-200">
      <MapView
        ref={mapRef}
        layer={layer}
        selectedPoint={selectedPoint}
        userLocation={userLocation}
        cameraTarget={cameraTarget}
        onMapClick={handleMapClick}
      />

      {/* Top floating bar */}
      <div className="pointer-events-none fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-20 flex items-center justify-between gap-2 md:inset-x-4 md:top-4">
        <div className="pointer-events-auto flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setReturnToInput(false);
              setProvinceOpen(true);
            }}
            className="flex h-11 min-w-0 max-w-[158px] sm:max-w-none items-center gap-1.5 rounded-xl bg-white/95 px-3 text-sm font-medium text-slate-900 shadow-[0_2px_12px_rgba(15,23,42,0.14)] backdrop-blur-md transition-transform hover:bg-white active:scale-[0.98]"
            aria-label="Chọn tỉnh và kinh tuyến trục VN-2000"
          >
            <span className="truncate">{province.shortName}</span>
            <span className="hidden font-mono text-xs tabular-nums text-slate-500 sm:inline">
              {province.lonLabel}
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/95 text-slate-600 shadow-[0_2px_12px_rgba(15,23,42,0.14)] backdrop-blur-md transition-colors hover:bg-white hover:text-slate-900 active:scale-[0.98]"
            aria-label="Giới thiệu ứng dụng VN2000"
            title="Giới thiệu ứng dụng"
          >
            <Info className="h-[18px] w-[18px]" />
          </button>
        </div>

        <div
          className="pointer-events-auto flex h-11 shrink-0 items-center gap-0.5 rounded-xl bg-white/95 p-1 shadow-[0_2px_12px_rgba(15,23,42,0.14)] backdrop-blur-md"
          role="group"
          aria-label="Chế độ bản đồ"
        >
          <button
            type="button"
            onClick={() => handleLayerChange('default')}
            aria-pressed={layer === 'default'}
            className={`h-9 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              layer === 'default'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mặc định
          </button>
          <button
            type="button"
            onClick={() => handleLayerChange('satellite')}
            aria-pressed={layer === 'satellite'}
            className={`h-9 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              layer === 'satellite'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Vệ tinh
          </button>
        </div>
      </div>

      {/* Transient notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed left-1/2 top-[calc(max(0.75rem,env(safe-area-inset-top))+3.5rem)] z-30 -translate-x-1/2 rounded-xl bg-slate-900/92 px-3.5 py-2 text-center text-xs font-medium text-white shadow-lg backdrop-blur-md whitespace-nowrap max-w-[calc(100vw-2rem)] truncate animate-fade-in"
        >
          {toast}
        </div>
      )}

      {/* Bottom floating controls (thumb zone on mobile, split bottom corners on desktop) */}
      <div className="pointer-events-none fixed inset-x-3 bottom-[max(1.35rem,env(safe-area-inset-bottom))] z-20 flex flex-col items-end gap-2.5 md:inset-x-4 md:bottom-6 md:flex-row-reverse md:items-end md:justify-between">
        {/* GPS & desktop zoom buttons */}
        <div className="pointer-events-auto flex flex-col items-center gap-2">
          <div className="hidden flex-col overflow-hidden rounded-xl bg-white/95 shadow-[0_2px_12px_rgba(15,23,42,0.14)] backdrop-blur-md md:flex">
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              className="flex h-10 w-10 items-center justify-center text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
              aria-label="Phóng to"
            >
              <Plus className="h-4 w-4" />
            </button>
            <div className="h-px w-full bg-slate-200/80" />
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              className="flex h-10 w-10 items-center justify-center text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
              aria-label="Thu nhỏ"
            >
              <Minus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleLocateMe()}
            disabled={isLocating}
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/95 text-slate-800 shadow-[0_2px_12px_rgba(15,23,42,0.16)] backdrop-blur-md transition-transform hover:bg-white active:scale-[0.96] disabled:opacity-75"
            aria-label="Vị trí hiện tại"
            title="Vị trí hiện tại"
          >
            {isLocating ? (
              <Loader2 className="h-5 w-5 animate-spin text-emerald-700" />
            ) : (
              <LocateFixed
                className={`h-5 w-5 ${
                  selectedPoint?.source === 'gps' ? 'text-blue-600' : 'text-slate-800'
                }`}
              />
            )}
          </button>
        </div>

        {/* Coordinate readout card */}
        <section
          aria-label="Tọa độ VN-2000"
          className="pointer-events-auto w-full rounded-2xl bg-white/95 shadow-[0_4px_20px_rgba(15,23,42,0.16)] backdrop-blur-md md:w-[400px]"
        >
          {selectedPoint && vn2000 ? (
            <div className="px-4 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
                  <span className="font-medium text-slate-700 truncate">{sourceLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">
                    {province.lonLabel} ({zone}°)
                  </span>
                  {selectedPoint.source === 'gps' && selectedPoint.accuracy !== undefined && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums whitespace-nowrap">
                        ±{Math.round(selectedPoint.accuracy)} m
                      </span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPoint(null)}
                  className="flex h-8 w-8 -mr-1.5 -my-1 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Ẩn tọa độ"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-slate-500">X (Bắc)</div>
                  <div className="mt-0.5 font-mono text-[19px] font-semibold tabular-nums tracking-tight text-slate-900 truncate select-text">
                    {formatVn2000(vn2000.x)}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-slate-500">Y (Đông)</div>
                  <div className="mt-0.5 font-mono text-[19px] font-semibold tabular-nums tracking-tight text-slate-900 truncate select-text">
                    {formatVn2000(vn2000.y)}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopyWgs84()}
                  className="min-w-0 truncate py-1 text-left font-mono text-[11px] tabular-nums text-slate-500 transition-colors hover:text-slate-900"
                  title="Chạm để sao chép WGS-84"
                >
                  {formatWgs84(selectedPoint.lat, selectedPoint.lng)}
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleCopyVn2000()}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200 active:scale-[0.98] whitespace-nowrap shrink-0"
                  >
                    {copiedVn ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                        Đã chép
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Sao chép
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputOpen(true)}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 active:scale-[0.98] whitespace-nowrap shrink-0"
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                    Nhập điểm
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <p className="text-sm text-slate-600 truncate">Chạm bản đồ để lấy tọa độ</p>
              <button
                type="button"
                onClick={() => setInputOpen(true)}
                className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 active:scale-[0.98] whitespace-nowrap"
              >
                <Crosshair className="h-3.5 w-3.5" />
                Nhập VN-2000
              </button>
            </div>
          )}
        </section>
      </div>

      <CoordInputSheet
        open={inputOpen}
        province={province}
        zone={zone}
        onClose={() => setInputOpen(false)}
        onOpenProvincePicker={() => {
          setInputOpen(false);
          setReturnToInput(true);
          setProvinceOpen(true);
        }}
        onSubmit={handlePlotVn2000}
      />

      <ProvinceSheet
        open={provinceOpen}
        selectedProvince={province}
        zone={zone}
        onClose={() => {
          setProvinceOpen(false);
          if (returnToInput) {
            setReturnToInput(false);
            setInputOpen(true);
          }
        }}
        onSelectProvince={handleSelectProvince}
        onChangeZone={handleChangeZone}
      />

      <AboutSheet
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        onCopyDescription={async (text) => {
          const ok = await copyToClipboard(text);
          if (ok) showToast('Đã sao chép mô tả ứng dụng.');
          return ok;
        }}
      />
    </main>
  );
}

export default App;
