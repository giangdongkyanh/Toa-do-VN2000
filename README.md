# VN2000 — Bản đồ tọa độ VN-2000 cho Android

Ứng dụng Android tối giản giúp xem bản đồ mặc định & ảnh vệ tinh, tra cứu tọa độ VN-2000 tại vị trí hiện tại hoặc điểm chạm trên bản đồ, và định vị điểm VN-2000 trực tiếp lên ảnh vệ tinh.

- **Tên ứng dụng:** `VN2000`
- **Mã gói (Package ID):** `com.vn2000.app`
- **Phiên bản:** `1.0.0`
- **Chuẩn chuyển đổi:** 7 tham số Helmert theo Quyết định `05/2007/QĐ-BTNMT` (hỗ trợ đủ 63 kinh tuyến trục tỉnh/thành, múi chiếu 3° và 6°)

---

## Cách xuất file APK tự động qua GitHub (không cần cài Android Studio)

1. Bấm đồng bộ dự án này lên kho **GitHub** của bạn.
2. Mở kho GitHub đó → vào mục **Actions** → chọn workflow **Build Android APK (VN2000)** (tự động chạy ngay khi đẩy mã lên nhánh `main`, hoặc bấm **Run workflow** để chạy thủ công).
3. Chờ khoảng 2–3 phút để chạy xong → kéo xuống mục **Artifacts** và tải file **`VN2000-v1.0.0-apk`** (bên trong có file `VN2000-v1.0.0.apk`), chép sang điện thoại Android và cài đặt.

## Cách build APK trên máy tính cá nhân (Android Studio)

```bash
npm install
npm run android:sync
npx cap open android
```

Trong Android Studio: chọn **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

---

## Nội dung giới thiệu ứng dụng (dùng để chia sẻ / đưa lên CH Play)

**Mô tả ngắn (≤ 80 ký tự):**
> Bản đồ tối giản xem tọa độ VN-2000 và định vị điểm VN-2000 lên ảnh vệ tinh.

**Mô tả chi tiết:**
> **VN2000** là ứng dụng bản đồ gọn nhẹ, thiết kế tối giản và dễ sử dụng nhất cho công việc đo đạc, địa chính, xây dựng, lâm nghiệp và kiểm tra thực địa trên điện thoại Android.
>
> **Tính năng chính:**
> - **Bản đồ Mặc định & Ảnh vệ tinh:** Chuyển đổi nhanh giữa bản đồ đường phố và ảnh vệ tinh rõ nét chỉ với 1 chạm.
> - **Xem tọa độ VN-2000 nhanh:** Hiển thị ngay tọa độ `X` (Bắc), `Y` (Đông) và `WGS-84` của vị trí GPS hiện tại hoặc bất kỳ điểm nào chạm trên bản đồ.
> - **Đưa điểm VN-2000 lên ảnh vệ tinh:** Nhập hoặc dán nhanh cặp tọa độ `X, Y` (có cảnh báo tự động khi nhập ngược X/Y), ứng dụng tự chuyển sang nền ảnh vệ tinh và ghim tâm ngắm đúng vị trí điểm.
> - **Đầy đủ 63 tỉnh/thành phố:** Hỗ trợ bảng kinh tuyến trục chuẩn của 63 tỉnh/thành, cho phép chọn múi chiếu 3° (địa chính) và múi chiếu 6° (quốc gia) với bộ 7 tham số chuẩn theo Quyết định 05/2007/QĐ-BTNMT.
> - **Tối giản & dễ thao tác:** Giao diện sạch, chữ số rõ nét ngoài trời, thao tác thuận tiện bằng một tay và sao chép tọa độ nhanh chóng.
