import { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';

const APP_ICON_SRC = '/src/assets/images/vn2000_app_icon_1798681367308.jpg';

export const APP_STORE_DESCRIPTION = `VN2000 — Bản đồ tra cứu và chuyển đổi tọa độ VN-2000 tối giản cho Android

VN2000 là ứng dụng bản đồ gọn nhẹ, tập trung vào các thao tác thực địa thiết yếu nhất dành cho cán bộ địa chính, trắc địa, xây dựng, lâm nghiệp và người cần kiểm tra vị trí thửa đất.

Tính năng chính:
• Xem bản đồ chế độ Mặc định và Ảnh vệ tinh rõ nét, chuyển đổi chỉ bằng 1 chạm.
• Lấy tọa độ VN-2000 (X Bắc, Y Đông) và WGS-84 của vị trí GPS hiện tại hoặc bất kỳ điểm nào chạm trên bản đồ.
• Nhập hoặc dán nhanh cặp tọa độ VN-2000 để định vị chính xác điểm đó trực tiếp trên bản đồ ảnh vệ tinh.
• Hỗ trợ đầy đủ kinh tuyến trục của 34 tỉnh, thành mới và 63 tỉnh cũ (múi chiếu 3° địa chính và 6° quốc gia), sử dụng bộ 7 tham số chuẩn theo Quyết định 05/2007/QĐ-BTNMT.
• Giao diện tối giản, dễ dùng bằng một tay, sao chép tọa độ nhanh chóng.`;

interface AboutSheetProps {
  open: boolean;
  onClose: () => void;
  onCopyDescription: (text: string) => Promise<boolean>;
}

export function AboutSheet({ open, onClose, onCopyDescription }: AboutSheetProps) {
  const [iconFailed, setIconFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    const ok = await onCopyDescription(APP_STORE_DESCRIPTION);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 backdrop-blur-[2px] md:items-center md:p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-sheet-title"
    >
      <div
        className="w-full rounded-t-3xl bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl md:max-w-md md:rounded-2xl md:p-6 animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 md:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            {iconFailed ? (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-800 font-mono text-xs font-bold tracking-tight text-white">
                VN2000
              </div>
            ) : (
              <img
                src={APP_ICON_SRC}
                alt="Biểu tượng ứng dụng VN2000"
                referrerPolicy="no-referrer"
                onError={() => setIconFailed(true)}
                className="h-14 w-14 shrink-0 rounded-2xl object-cover shadow-sm"
              />
            )}
            <div className="min-w-0">
              <h2 id="about-sheet-title" className="text-lg font-semibold tracking-tight text-slate-900">
                VN2000
              </h2>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                <span>Phiên bản 1.0.0</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">com.vn2000.app</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 -mr-2 -mt-1 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          Ứng dụng bản đồ tối giản giúp tra cứu nhanh tọa độ VN-2000 từ vị trí GPS hoặc điểm chọn trên bản đồ, và định vị điểm VN-2000 trực tiếp lên ảnh vệ tinh.
        </p>

        <ul className="mt-4 divide-y divide-slate-100 border-y border-slate-100 text-sm text-slate-700">
          <li className="py-2.5">Bản đồ mặc định và ảnh vệ tinh rõ nét</li>
          <li className="py-2.5">Kinh tuyến trục 34 tỉnh mới và 63 tỉnh cũ (múi 3° và 6°)</li>
          <li className="py-2.5">Chuyển đổi chuẩn 7 tham số QĐ 05/2007/QĐ-BTNMT</li>
        </ul>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200 active:scale-[0.99] whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-700" />
                Đã sao chép mô tả
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Sao chép mô tả ứng dụng
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
