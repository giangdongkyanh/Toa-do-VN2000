import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Search, X } from 'lucide-react';
import { filterProvinces, type ProvinceMeridian } from '../data/provinces';
import type { ZoneWidth } from '../utils/vn2000';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface ProvinceSheetProps {
  open: boolean;
  selectedProvince: ProvinceMeridian;
  zone: ZoneWidth;
  onClose: () => void;
  onSelectProvince: (province: ProvinceMeridian) => void;
  onChangeZone: (zone: ZoneWidth) => void;
}

export function ProvinceSheet({
  open,
  selectedProvince,
  zone,
  onClose,
  onSelectProvince,
  onChangeZone,
}: ProvinceSheetProps) {
  const [query, setQuery] = useState('');
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const filtered = useMemo(() => filterProvinces(query), [query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setShowIOSGuide(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 backdrop-blur-[2px] md:items-center md:p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="province-sheet-title"
    >
      <div
        className="flex max-h-[82dvh] w-full flex-col rounded-t-3xl bg-white pt-3 shadow-2xl md:max-h-[78dvh] md:max-w-md md:rounded-2xl md:pt-5 animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-2.5 h-1 w-10 shrink-0 rounded-full bg-slate-300 md:hidden" />

        <div className="flex shrink-0 items-center justify-between gap-3 px-5">
          <h2 id="province-sheet-title" className="text-lg font-semibold tracking-tight text-slate-900">
            Kinh tuyến trục VN-2000
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 -mr-2 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 shrink-0 space-y-3 px-5 pb-3 border-b border-slate-100">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => onChangeZone(3)}
              className={`h-10 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                zone === 3
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Múi 3° · Địa chính
            </button>
            <button
              type="button"
              onClick={() => onChangeZone(6)}
              className={`h-10 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                zone === 6
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Múi 6° · Quốc gia
            </button>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tỉnh, thành phố..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
                aria-label="Xóa tìm kiếm"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">Không tìm thấy tỉnh phù hợp.</p>
          ) : (
            <ul>
              {filtered.map((item) => {
                const isSelected = item.id === selectedProvince.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectProvince(item)}
                      className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3.5 text-left transition-colors ${
                        isSelected ? 'bg-emerald-50/80 text-emerald-900' : 'text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`text-sm ${isSelected ? 'font-semibold' : 'font-normal'}`}>
                        {item.name}
                      </span>
                      <span className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-xs tabular-nums text-slate-500">
                          {item.lonLabel}
                        </span>
                        {isSelected ? (
                          <Check className="h-4 w-4 text-emerald-700" />
                        ) : (
                          <span className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {!isInstalled && (isInstallable || isIOS) && (
          <div className="shrink-0 border-t border-slate-100 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {isInstallable ? (
              <button
                type="button"
                onClick={() => void install()}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-200 whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                Cài đặt lên màn hình chính
              </button>
            ) : showIOSGuide ? (
              <p className="text-xs leading-relaxed text-slate-600">
                Trong Safari, chạm biểu tượng <span className="font-semibold text-slate-900">Chia sẻ</span> rồi chọn{' '}
                <span className="font-semibold text-slate-900">Thêm vào màn hình chính</span>.
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setShowIOSGuide(true)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-200 whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                Thêm vào màn hình chính
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
