export interface ProvinceMeridian {
  id: string;
  name: string;
  shortName: string;
  lon0: number;
  lonLabel: string;
  searchKey: string;
}

function stripDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function formatLonLabel(lon0: number): string {
  const deg = Math.floor(lon0);
  const min = Math.round((lon0 - deg) * 60);
  return `${deg}°${min.toString().padStart(2, '0')}'`;
}

function p(id: string, name: string, lon0: number, shortName?: string, aliases = ''): ProvinceMeridian {
  const lonLabel = formatLonLabel(lon0);
  return {
    id,
    name,
    shortName: shortName ?? name,
    lon0,
    lonLabel,
    searchKey: stripDiacritics(`${name} ${shortName ?? ''} ${lonLabel} ${lon0} ${aliases}`),
  };
}

export const VIETNAM_PROVINCES: ProvinceMeridian[] = [
  // 34 tỉnh, thành từ 01/07/2025 (Thông tư 24/2025/TT-BNNMT)
  p('new-ha-noi', 'TP. Hà Nội', 105, undefined, 'hn'),
  p('new-an-giang', 'An Giang', 104.75, undefined, ''),
  p('new-bac-ninh', 'Bắc Ninh', 107, undefined, ''),
  p('new-ca-mau', 'Cà Mau', 104.5, undefined, ''),
  p('new-cao-bang', 'Cao Bằng', 105.75, undefined, ''),
  p('new-dak-lak', 'Đắk Lắk', 108.5, undefined, ''),
  p('new-dien-bien', 'Điện Biên', 103, undefined, ''),
  p('new-dong-nai', 'Đồng Nai', 107.75, undefined, ''),
  p('new-dong-thap', 'Đồng Tháp', 105, undefined, ''),
  p('new-gia-lai', 'Gia Lai', 108.25, undefined, ''),
  p('new-ha-tinh', 'Hà Tĩnh', 105.5, undefined, ''),
  p('new-hung-yen', 'Hưng Yên', 105.5, undefined, ''),
  p('new-khanh-hoa', 'Khánh Hòa', 108.25, undefined, ''),
  p('new-lai-chau', 'Lai Châu', 104.75, undefined, ''),
  p('new-lang-son', 'Lạng Sơn', 107.25, undefined, ''),
  p('new-lao-cai', 'Lào Cai', 104.75, undefined, ''),
  p('new-lam-dong', 'Lâm Đồng', 107.75, undefined, ''),
  p('new-nghe-an', 'Nghệ An', 104.75, undefined, ''),
  p('new-ninh-binh', 'Ninh Bình', 105, undefined, ''),
  p('new-phu-tho', 'Phú Thọ', 104.75, undefined, ''),
  p('new-quang-ngai', 'Quảng Ngãi', 108, undefined, ''),
  p('new-quang-ninh', 'Quảng Ninh', 107.75, undefined, ''),
  p('new-quang-tri', 'Quảng Trị', 106, undefined, ''),
  p('new-son-la', 'Sơn La', 104, undefined, ''),
  p('new-tay-ninh', 'Tây Ninh', 105.75, undefined, ''),
  p('new-thai-nguyen', 'Thái Nguyên', 106.5, undefined, ''),
  p('new-thanh-hoa', 'Thanh Hóa', 105, undefined, ''),
  p('new-can-tho', 'TP. Cần Thơ', 105, undefined, ''),
  p('new-da-nang', 'TP. Đà Nẵng', 107.75, undefined, 'dn'),
  p('new-hai-phong', 'TP. Hải Phòng', 105.75, undefined, ''),
  p('new-ho-chi-minh', 'TP. Hồ Chí Minh', 105.75, undefined, 'hcm saigon sai gon'),
  p('new-hue', 'TP. Huế', 107, undefined, ''),
  p('new-tuyen-quang', 'Tuyên Quang', 106, undefined, ''),
  p('new-vinh-long', 'Vĩnh Long', 105.5, undefined, ''),

  // 63 tỉnh, thành cũ: dùng cho hồ sơ lập trước 01/07/2025
  p('ha-noi', 'TP. Hà Nội (trước 7/2025)', 105.0, 'Hà Nội (cũ)', 'hn'),
  p('ho-chi-minh', 'TP. Hồ Chí Minh (trước 7/2025)', 105.75, 'TP. HCM (cũ)', 'hcm saigon sai gon'),
  p('da-nang', 'TP. Đà Nẵng (trước 7/2025)', 107.75, 'Đà Nẵng (cũ)', 'dn'),
  p('hai-phong', 'TP. Hải Phòng (trước 7/2025)', 105.75, 'Hải Phòng (cũ)', 'hp'),
  p('can-tho', 'TP. Cần Thơ (trước 7/2025)', 105.0, 'Cần Thơ (cũ)', 'ct'),
  p('hue', 'Thừa Thiên Huế (trước 7/2025)', 107.0, 'Huế (cũ)', 'thua thien hue'),
  p('an-giang', 'An Giang (trước 7/2025)', 104.75, 'An Giang (cũ)', ''),
  p('ba-ria-vung-tau', 'Bà Rịa - Vũng Tàu (trước 7/2025)', 107.75, 'Vũng Tàu (cũ)', 'brvt'),
  p('bac-giang', 'Bắc Giang (trước 7/2025)', 107.0, 'Bắc Giang (cũ)', ''),
  p('bac-kan', 'Bắc Kạn (trước 7/2025)', 106.5, 'Bắc Kạn (cũ)', ''),
  p('bac-lieu', 'Bạc Liêu (trước 7/2025)', 105.0, 'Bạc Liêu (cũ)', ''),
  p('bac-ninh', 'Bắc Ninh (trước 7/2025)', 105.5, 'Bắc Ninh (cũ)', ''),
  p('ben-tre', 'Bến Tre (trước 7/2025)', 105.75, 'Bến Tre (cũ)', ''),
  p('binh-dinh', 'Bình Định (trước 7/2025)', 108.25, 'Bình Định (cũ)', ''),
  p('binh-duong', 'Bình Dương (trước 7/2025)', 105.75, 'Bình Dương (cũ)', ''),
  p('binh-phuoc', 'Bình Phước (trước 7/2025)', 106.25, 'Bình Phước (cũ)', ''),
  p('binh-thuan', 'Bình Thuận (trước 7/2025)', 108.5, 'Bình Thuận (cũ)', ''),
  p('ca-mau', 'Cà Mau (trước 7/2025)', 104.5, 'Cà Mau (cũ)', ''),
  p('cao-bang', 'Cao Bằng (trước 7/2025)', 105.75, 'Cao Bằng (cũ)', ''),
  p('dak-lak', 'Đắk Lắk (trước 7/2025)', 108.5, 'Đắk Lắk (cũ)', 'dac lac'),
  p('dak-nong', 'Đắk Nông (trước 7/2025)', 108.5, 'Đắk Nông (cũ)', 'dac nong'),
  p('dien-bien', 'Điện Biên (trước 7/2025)', 103.0, 'Điện Biên (cũ)', ''),
  p('dong-nai', 'Đồng Nai (trước 7/2025)', 107.75, 'Đồng Nai (cũ)', ''),
  p('dong-thap', 'Đồng Tháp (trước 7/2025)', 105.0, 'Đồng Tháp (cũ)', ''),
  p('gia-lai', 'Gia Lai (trước 7/2025)', 108.5, 'Gia Lai (cũ)', ''),
  p('ha-giang', 'Hà Giang (trước 7/2025)', 105.5, 'Hà Giang (cũ)', ''),
  p('ha-nam', 'Hà Nam (trước 7/2025)', 105.0, 'Hà Nam (cũ)', ''),
  p('ha-tinh', 'Hà Tĩnh (trước 7/2025)', 105.5, 'Hà Tĩnh (cũ)', ''),
  p('hai-duong', 'Hải Dương (trước 7/2025)', 105.5, 'Hải Dương (cũ)', ''),
  p('hau-giang', 'Hậu Giang (trước 7/2025)', 105.0, 'Hậu Giang (cũ)', ''),
  p('hoa-binh', 'Hòa Bình (trước 7/2025)', 106.0, 'Hòa Bình (cũ)', ''),
  p('hung-yen', 'Hưng Yên (trước 7/2025)', 105.5, 'Hưng Yên (cũ)', ''),
  p('khanh-hoa', 'Khánh Hòa (trước 7/2025)', 108.25, 'Khánh Hòa (cũ)', ''),
  p('kien-giang', 'Kiên Giang (trước 7/2025)', 104.5, 'Kiên Giang (cũ)', ''),
  p('kon-tum', 'Kon Tum (trước 7/2025)', 107.5, 'Kon Tum (cũ)', ''),
  p('lai-chau', 'Lai Châu (trước 7/2025)', 103.0, 'Lai Châu (cũ)', ''),
  p('lam-dong', 'Lâm Đồng (trước 7/2025)', 107.75, 'Lâm Đồng (cũ)', ''),
  p('lang-son', 'Lạng Sơn (trước 7/2025)', 107.25, 'Lạng Sơn (cũ)', ''),
  p('lao-cai', 'Lào Cai (trước 7/2025)', 104.75, 'Lào Cai (cũ)', ''),
  p('long-an', 'Long An (trước 7/2025)', 105.75, 'Long An (cũ)', ''),
  p('nam-dinh', 'Nam Định (trước 7/2025)', 105.5, 'Nam Định (cũ)', ''),
  p('nghe-an', 'Nghệ An (trước 7/2025)', 104.75, 'Nghệ An (cũ)', ''),
  p('ninh-binh', 'Ninh Bình (trước 7/2025)', 105.0, 'Ninh Bình (cũ)', ''),
  p('ninh-thuan', 'Ninh Thuận (trước 7/2025)', 108.25, 'Ninh Thuận (cũ)', ''),
  p('phu-tho', 'Phú Thọ (trước 7/2025)', 104.75, 'Phú Thọ (cũ)', ''),
  p('phu-yen', 'Phú Yên (trước 7/2025)', 108.5, 'Phú Yên (cũ)', ''),
  p('quang-binh', 'Quảng Bình (trước 7/2025)', 106.0, 'Quảng Bình (cũ)', ''),
  p('quang-nam', 'Quảng Nam (trước 7/2025)', 107.75, 'Quảng Nam (cũ)', ''),
  p('quang-ngai', 'Quảng Ngãi (trước 7/2025)', 108.0, 'Quảng Ngãi (cũ)', ''),
  p('quang-ninh', 'Quảng Ninh (trước 7/2025)', 107.75, 'Quảng Ninh (cũ)', ''),
  p('quang-tri', 'Quảng Trị (trước 7/2025)', 106.25, 'Quảng Trị (cũ)', ''),
  p('soc-trang', 'Sóc Trăng (trước 7/2025)', 105.5, 'Sóc Trăng (cũ)', ''),
  p('son-la', 'Sơn La (trước 7/2025)', 104.0, 'Sơn La (cũ)', ''),
  p('tay-ninh', 'Tây Ninh (trước 7/2025)', 105.5, 'Tây Ninh (cũ)', ''),
  p('thai-binh', 'Thái Bình (trước 7/2025)', 105.5, 'Thái Bình (cũ)', ''),
  p('thai-nguyen', 'Thái Nguyên (trước 7/2025)', 106.5, 'Thái Nguyên (cũ)', ''),
  p('thanh-hoa', 'Thanh Hóa (trước 7/2025)', 105.0, 'Thanh Hóa (cũ)', ''),
  p('tien-giang', 'Tiền Giang (trước 7/2025)', 105.75, 'Tiền Giang (cũ)', ''),
  p('tra-vinh', 'Trà Vinh (trước 7/2025)', 105.5, 'Trà Vinh (cũ)', ''),
  p('tuyen-quang', 'Tuyên Quang (trước 7/2025)', 106.0, 'Tuyên Quang (cũ)', ''),
  p('vinh-long', 'Vĩnh Long (trước 7/2025)', 105.5, 'Vĩnh Long (cũ)', ''),
  p('vinh-phuc', 'Vĩnh Phúc (trước 7/2025)', 105.0, 'Vĩnh Phúc (cũ)', ''),
  p('yen-bai', 'Yên Bái (trước 7/2025)', 104.75, 'Yên Bái (cũ)', ''),
];

export const DEFAULT_PROVINCE = VIETNAM_PROVINCES[0];

export function filterProvinces(query: string): ProvinceMeridian[] {
  const normalized = stripDiacritics(query.trim());
  if (!normalized) return VIETNAM_PROVINCES;
  return VIETNAM_PROVINCES.filter((item) => item.searchKey.includes(normalized));
}
