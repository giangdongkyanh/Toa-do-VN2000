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
  // Centrally governed cities first for quick access, then A-Z
  p('ha-noi', 'TP. Hà Nội', 105.0, 'Hà Nội', 'hn'),
  p('ho-chi-minh', 'TP. Hồ Chí Minh', 105.75, 'TP. HCM', 'hcm saigon sai gon'),
  p('da-nang', 'TP. Đà Nẵng', 107.75, 'Đà Nẵng', 'dn'),
  p('hai-phong', 'TP. Hải Phòng', 105.75, 'Hải Phòng', 'hp'),
  p('can-tho', 'TP. Cần Thơ', 105.0, 'Cần Thơ', 'ct'),
  p('hue', 'TP. Huế', 107.0, 'Huế', 'thua thien hue'),

  // All remaining provinces (official VN-2000 central meridians)
  p('an-giang', 'An Giang', 104.75),
  p('ba-ria-vung-tau', 'Bà Rịa - Vũng Tàu', 107.75, 'Vũng Tàu', 'brvt'),
  p('bac-giang', 'Bắc Giang', 107.0),
  p('bac-kan', 'Bắc Kạn', 106.5),
  p('bac-lieu', 'Bạc Liêu', 105.0),
  p('bac-ninh', 'Bắc Ninh', 105.5),
  p('ben-tre', 'Bến Tre', 105.75),
  p('binh-dinh', 'Bình Định', 108.25),
  p('binh-duong', 'Bình Dương', 105.75),
  p('binh-phuoc', 'Bình Phước', 106.25),
  p('binh-thuan', 'Bình Thuận', 108.5),
  p('ca-mau', 'Cà Mau', 104.5),
  p('cao-bang', 'Cao Bằng', 105.75),
  p('dak-lak', 'Đắk Lắk', 108.5, undefined, 'dac lac'),
  p('dak-nong', 'Đắk Nông', 108.5, undefined, 'dac nong'),
  p('dien-bien', 'Điện Biên', 103.0),
  p('dong-nai', 'Đồng Nai', 107.75),
  p('dong-thap', 'Đồng Tháp', 105.0),
  p('gia-lai', 'Gia Lai', 108.5),
  p('ha-giang', 'Hà Giang', 105.5),
  p('ha-nam', 'Hà Nam', 105.0),
  p('ha-tinh', 'Hà Tĩnh', 105.5),
  p('hai-duong', 'Hải Dương', 105.5),
  p('hau-giang', 'Hậu Giang', 105.0),
  p('hoa-binh', 'Hòa Bình', 106.0),
  p('hung-yen', 'Hưng Yên', 105.5),
  p('khanh-hoa', 'Khánh Hòa', 108.25),
  p('kien-giang', 'Kiên Giang', 104.5),
  p('kon-tum', 'Kon Tum', 107.5),
  p('lai-chau', 'Lai Châu', 103.0),
  p('lam-dong', 'Lâm Đồng', 107.75),
  p('lang-son', 'Lạng Sơn', 107.25),
  p('lao-cai', 'Lào Cai', 104.75),
  p('long-an', 'Long An', 105.75),
  p('nam-dinh', 'Nam Định', 105.5),
  p('nghe-an', 'Nghệ An', 104.75),
  p('ninh-binh', 'Ninh Bình', 105.0),
  p('ninh-thuan', 'Ninh Thuận', 108.25),
  p('phu-tho', 'Phú Thọ', 104.75),
  p('phu-yen', 'Phú Yên', 108.5),
  p('quang-binh', 'Quảng Bình', 106.0),
  p('quang-nam', 'Quảng Nam', 107.75),
  p('quang-ngai', 'Quảng Ngãi', 108.0),
  p('quang-ninh', 'Quảng Ninh', 107.75),
  p('quang-tri', 'Quảng Trị', 106.25),
  p('soc-trang', 'Sóc Trăng', 105.5),
  p('son-la', 'Sơn La', 104.0),
  p('tay-ninh', 'Tây Ninh', 105.5),
  p('thai-binh', 'Thái Bình', 105.5),
  p('thai-nguyen', 'Thái Nguyên', 106.5),
  p('thanh-hoa', 'Thanh Hóa', 105.0),
  p('tien-giang', 'Tiền Giang', 105.75),
  p('tra-vinh', 'Trà Vinh', 105.5),
  p('tuyen-quang', 'Tuyên Quang', 106.0),
  p('vinh-long', 'Vĩnh Long', 105.5),
  p('vinh-phuc', 'Vĩnh Phúc', 105.0),
  p('yen-bai', 'Yên Bái', 104.75),
];

export const DEFAULT_PROVINCE = VIETNAM_PROVINCES[0];

export function filterProvinces(query: string): ProvinceMeridian[] {
  const normalized = stripDiacritics(query.trim());
  if (!normalized) return VIETNAM_PROVINCES;
  return VIETNAM_PROVINCES.filter((item) => item.searchKey.includes(normalized));
}
