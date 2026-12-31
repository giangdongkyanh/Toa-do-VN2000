import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowUpDown, Crosshair, X } from 'lucide-react';
import type { ProvinceMeridian } from '../data/provinces';
import {
  looksSwapped,
  parseNumberInput,
  splitPastedPair,
  type Meridian6,
  type ZoneWidth,
} from '../utils/vn2000';

interface CoordInputSheetProps {
  open: boolean;
  province: ProvinceMeridian;
  zone: ZoneWidth;
  meridian6: Meridian6;
  onChangeMeridian6: (value: Meridian6) => void;
  initialX?: string;
  initialY?: string;
  onClose: () => void;
  onOpenProvincePicker: () => void;
  onSubmit: (x: number, y: number) => void;
}

export function CoordInputSheet({
  open,
  province,
  zone,
  meridian6,
  onChangeMeridian6,
  initialX = '',
  initialY = '',
  onClose,
  onOpenProvincePicker,
  onSubmit,
}: CoordInputSheetProps) {
  const [xText, setXText] = useState(initialX);
  const [yText, setYText] = useState(initialY);
  const [error, setError] = useState<string | null>(null);
  const xInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setError(null);
      if (initialX && !xText) setXText(initialX);
      if (initialY && !yText) setYText(initialY);
      const timer = window.setTimeout(() => {
        xInputRef.current?.focus();
      }, 120);
      return () => window.clearTimeout(timer);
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

  const parsedX = parseNumberInput(xText);
  const parsedY = parseNumberInput(yText);
  const showSwapHint = parsedX !== null && parsedY !== null && looksSwapped(parsedX, parsedY);

  const handlePasteX = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text');
    const pair = splitPastedPair(pasted);
    if (pair) {
      event.preventDefault();
      setXText(pair[0]);
      setYText(pair[1]);
      setError(null);
    }
  };

  const handleSwap = () => {
    setXText(yText);
    setYText(xText);
    setError(null);
  };

  const handleClear = () => {
    setXText('');
    setYText('');
    setError(null);
    xInputRef.current?.focus();
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const x = parseNumberInput(xText);
    const y = parseNumberInput(yText);

    if (x === null || y === null) {
      setError('Thiếu hoặc sai định dạng X, Y. Ví dụ: 2326346.73');
      return;
    }

    setError(null);
    onSubmit(x, y);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/40 backdrop-blur-[2px] md:items-center md:p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="vn-input-title"
    >
      <div
        className="w-full rounded-t-3xl bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl md:max-w-md md:rounded-2xl md:p-6 animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 md:hidden" />

        <div className="flex items-center justify-between gap-3">
          <h2 id="vn-input-title" className="text-lg font-semibold tracking-tight text-slate-900">
            Nhập tọa độ VN-2000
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

        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate">
            {zone === 3 ? `${province.name} · ${province.lonLabel}` : `Kinh tuyến trục ${meridian6}°`} · Múi {zone}°
          </span>
          <button
            type="button"
            onClick={onOpenProvincePicker}
            className="shrink-0 font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap py-1"
          >
            Đổi tỉnh
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
          {zone === 6 && (
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
              {([105, 111, 117] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={meridian6 === value}
                  onClick={() => onChangeMeridian6(value)}
                  className={`h-9 rounded-lg text-xs font-semibold ${
                    meridian6 === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {value}°
                </button>
              ))}
            </div>
          )}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="coord-x" className="text-sm font-medium text-slate-700">
                X (Bắc · mét)
              </label>
              <div className="flex items-center gap-3">
                {(xText || yText) && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800 whitespace-nowrap"
                  >
                    Xóa
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSwap}
                  className="flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  Đảo X / Y
                </button>
              </div>
            </div>
            <input
              ref={xInputRef}
              id="coord-x"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              value={xText}
              onChange={(e) => {
                setXText(e.target.value);
                if (error) setError(null);
              }}
              onPaste={handlePasteX}
              placeholder="2326346.73"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-lg font-medium tabular-nums text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
            />
          </div>

          <div>
            <label htmlFor="coord-y" className="mb-1.5 block text-sm font-medium text-slate-700">
              Y (Đông · mét)
            </label>
            <input
              id="coord-y"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              value={yText}
              onChange={(e) => {
                setYText(e.target.value);
                if (error) setError(null);
              }}
              placeholder="588589.02"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-lg font-medium tabular-nums text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
            />
          </div>

          {showSwapHint && !error && (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>X và Y có vẻ bị ngược vị trí.</span>
              </div>
              <button
                type="button"
                onClick={handleSwap}
                className="shrink-0 font-semibold text-amber-900 underline underline-offset-2 whitespace-nowrap"
              >
                Đảo lại
              </button>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-800 active:scale-[0.99] whitespace-nowrap"
          >
            <Crosshair className="h-4 w-4" />
            Xem trên ảnh vệ tinh
          </button>
        </form>
      </div>
    </div>
  );
}
