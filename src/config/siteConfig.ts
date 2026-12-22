/**
 * ============================================================================
 * 오아시스 에이전시 공식 사이트 정보 & E-E-A-T 신뢰도 설정 파일
 * ----------------------------------------------------------------------------
 * [안내] 아래 항목 중 실제 사업자/연락처 정보로 교체가 필요한 값들은
 * 비워두었거나 안내 주석([직접 입력 필요])을 달아두었습니다.
 * 실제 정보를 입력한 뒤 저장하고 `npm run build`를 실행하면
 * 푸터, 개인정보처리방침, 이용약관, JSON-LD 구조화 데이터 및 정적 페이지에 자동 반영됩니다.
 * ============================================================================
 */

export const SITE_CONFIG = {
  // 1. 브랜드 & 사이트 기본 정보
  brandName: '오아시스 에이전시',
  englishBrandName: 'OASIS VIP AGENCY',
  siteUrl: 'https://oasis46.com',
  foundedYear: '2011',
  operatingYears: '13년 현지 직영',
  yearsSummary: '13년 무사고',
  partnerCredentialLabel: 'PAGCOR 라이선스 리조트 공식 파트너',

  // 2. 작성자 및 에디토리얼 팀 일관성 설정 (혼용 방지용 공식 단일 명칭)
  editorialTeamName: '오아시스 공식 VIP 에디토리얼 팀',
  editorialTeamTitle: '필리핀 현지 직영 컨시어지 & 리조트 전문 에디터',

  // 3. 대표자 및 공식 라이선스 정보 ([직접 입력 필요] 실제 정보 확인 후 수정하세요)
  representative: '강태진', // [직접 입력 필요] 실제 대표자 성명
  businessName: '오아시스 VIP 에이전시 (OASIS VIP AGENCY)', // [직접 입력 필요] 실제 상호/법인명
  businessRegistrationNumber: '', // [직접 입력 필요] 예: '123-45-67890' (비워두면 푸터/약관에 미표시)
  licenseNumber: 'VIP Agency Partnered with PAGCOR-Licensed Resorts',
  companyAddress: '', // [직접 입력 필요] 실제 마닐라 현지 오피스 주소 (예: 'Parañaque, Metro Manila, Philippines')
  operatingRegion: '필리핀 마닐라(엔터테인먼트 시티·뉴포트 시티) · 클락 경제자유구역',

  // 4. 공식 문의 연락처 ([직접 입력 필요] 실제 전화번호가 개통되면 입력해 주세요)
  contact: {
    phoneNumber: '', // [직접 입력 필요] 예: '+63-917-000-0000' 또는 '070-0000-0000' (비워두면 전화번호 미노출)
    email: 'tony530421@gmail.com',
    kakaoId: 'oasis66',
    kakaoUrl: 'https://open.kakao.com/o/pNldnRKi',
    telegramId: '@oasis46',
    telegramUrl: 'https://t.me/oasis46',
    operatingHours: '24시간 365일 연중무휴 VIP 컨시어지 데스크 운영',
  },

  // 5. 개인정보 보호책임자 및 약관 기준일 ([직접 입력 필요])
  legal: {
    privacyOfficerName: '오아시스 개인정보 보호책임팀', // [직접 입력 필요] 실제 개인정보 보호책임자 성명
    privacyOfficerEmail: 'tony530421@gmail.com',
    effectiveDate: '2026-01-01', // 시행일자
  },

  // 6. 검증된 유효 연락처/자격 판별용 헬퍼 (구버전 기본값 자동 교체 지원)
  isPlaceholderValue(value?: string): boolean {
    if (!value) return true;
    const trimmed = value.trim();
    if (!trimmed) return true;
    return /123[- ]4567|070-8098-7788|OASIS TOWER 18F|000-0000|vip@oasis-agent\.com|PAGCOR Certified Official Agency No\. 2018-0914-MNL|PAGCOR\s*·\s*GAB\s*·\s*PCSO/i.test(
      trimmed
    );
  },
} as const;

export const SITE_INFO = SITE_CONFIG;

export type StaticSiteConfig = typeof SITE_CONFIG;
