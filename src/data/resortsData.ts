import { FAQItem, ResortSlug } from '../types';

export interface ResortDetailInfo {
  slug: ResortSlug;
  casinoId: string;
  name: string;
  englishName: string;
  regionLabel: string;
  area: '마닐라' | '클락';
  heroImage: string;
  heroImageAlt: string;
  hotelRating: string;
  airportDistance: string;
  roomScale: string;
  tableGames: string;
  vipRooms: string;
  headline: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  summary: string;
  overviewParagraphs: string[];
  oasisBenefits: string[];
  features: string[];
  diningAndAmenities: string[];
  mapQuery: string;
  mapAddress: string;
  faqs: FAQItem[];
  relatedPostKeywords: string[];
}

export const RESORTS_DATA: Record<ResortSlug, ResortDetailInfo> = {
  'okada-manila': {
    slug: 'okada-manila',
    casinoId: 'okada-manila',
    name: '오카다 마닐라',
    englishName: 'Okada Manila Resort & Casino',
    regionLabel: '마닐라 엔터테인먼트 시티',
    area: '마닐라',
    heroImage: '/images/spots/spot_item_2.webp',
    heroImageAlt: '마닐라 엔터테인먼트 시티 오카다 마닐라 5성급 복합 리조트 외관과 분수 광장',
    hotelRating: '포브스 5성급 (Forbes 5-Star)',
    airportDistance: '마닐라 니노이 아키노 국제공항(NAIA) 차량 약 10~15분',
    roomScale: '993개 전 객실 럭셔리 스위트 및 빌라 구성',
    tableGames: 'VIP 전용 하이리밋 테이블 및 멀티 게임 라운지 (500+ 테이블)',
    vipRooms: '오카다 프라이빗 VIP 살롱 · 단독 룸 1:1 전담 배정',
    headline: '세계 최대 분수 쇼와 전 객실 스위트급 시설을 갖춘 마닐라 대표 5성급 복합 리조트',
    seoTitle: '오카다 마닐라 VIP 가이드 & 스위트 프리룸 혜택 | 오아시스 에이전시',
    seoDescription:
      '마닐라 엔터테인먼트 시티 대표 5성급 복합 리조트 오카다 마닐라(Okada Manila) 공식 VIP 에이전시 안내. 스위트룸 프리룸, 공항 패스트트랙, 전용 살롱 혜택을 확인하세요.',
    seoKeywords: '오카다 마닐라, 오카다 카지노, 오카다 프리룸, 오카다 VIP, 마닐라 오카다 에이전시, 오아시스 에이전시',
    summary:
      '아시아 최대 규모의 멀티컬러 분수 쇼(더 파운틴)와 전 객실 자쿠지·드레스룸이 설계된 마닐라 대표 랜드마크 리조트입니다. 오아시스 공식 에이전시를 통해 스위트룸 프리룸 바우처 및 공항 전용 리무진 픽업 혜택을 안내받을 수 있습니다.',
    overviewParagraphs: [
      '오카다 마닐라(Okada Manila)는 필리핀 마닐라 베이 엔터테인먼트 시티의 중심에 자리한 초특급 복합 리조트입니다. 포브스 트래블 가이드 5성급을 연속 획득한 객실 컨디션과 3만 제곱미터 이상 규모의 게이밍 플로어를 갖추고 있어 처음 마닐라를 찾는 고객부터 하이롤러 VIP까지 폭넓은 선호를 받고 있습니다.',
      '전 객실이 디럭스룸 기준에서도 약 60㎡ 이상으로 설계되어 있으며, 2인용 제트 욕조와 분리형 샤워 부스, 스마트 객실 제어 태블릿을 기본 제공합니다. 코럴 윙(Coral Wing)과 펄 윙(Pearl Wing) 두 개 동으로 구성되어 동선과 선호에 맞춰 객실 타입을 선택하실 수 있습니다.',
      '오아시스 공식 VIP 에이전시는 오카다 마닐라와의 공식 정켓 파트너십을 기반으로 공항 패스트트랙 입국 의전, 전용 세단·알파드 차량 픽업, 일정 조건 충족 시 5성급 디럭스 및 주니어 스위트 프리룸 바우처 지원, 24시간 한국인 매니저 밀착 케어를 제공합니다.',
    ],
    oasisBenefits: [
      'VIP 회원 전용 디럭스·주니어 스위트 프리룸 지원 및 객실 업그레이드 안내',
      '마닐라 공항 도착 패스트트랙 의전 및 전용 고급 리무진 픽업·샌딩',
      '프라이빗 VIP 전용 살롱 단독 테이블 배정 및 24시간 한국인 전담 매니저 동행',
      '리조트 내 프리미엄 다이닝·스파 예약 및 투명한 실시간 정산 원칙 적용',
    ],
    features: [
      '세계 최대 규모 멀티컬러 음악 분수 쇼 더 파운틴(The Fountain)',
      '전 객실 60㎡ 이상 스위트급 설계 및 이탈리아산 대리석 욕실·제트 욕조',
      '실내 대형 비치 클럽 코브 마닐라(Cove Manila) 및 리트리트 스파 보유',
      '코럴 윙·펄 윙 2개 타워 및 40여 개 글로벌 파인다이닝·명품 쇼핑 아케이드',
    ],
    diningAndAmenities: [
      '메들리 뷔페(Medley Buffet) — 조식·석식 인터내셔널 럭셔리 뷔페',
      '기념품·명품 부티크 리테일 블러바드 및 가족형 실내 시설 PLAY',
      '엔포(Enbu) 정통 일식 · 레드 스파이스(Red Spice) 광둥식 중식 다이닝',
      '더 리트리트 스파(The Retreat Spa) 포브스 5성급 프라이빗 웰니스 센터',
    ],
    mapQuery: 'Okada Manila Entertainment City',
    mapAddress: 'New Seaside Dr, Entertainment City, Parañaque, 1701 Metro Manila, Philippines',
    faqs: [
      {
        id: 'okada-faq-1',
        category: '오카다 마닐라',
        question: '오카다 마닐라 디럭스룸과 주니어 스위트룸의 가장 큰 차이는 무엇인가요?',
        answer:
          '디럭스룸(약 60㎡)은 침실과 욕실이 효율적으로 연결된 1~2인 최적 구조이며, 주니어 스위트(약 100~120㎡)는 독립된 거실·응접 공간과 별도 게스트 화장실이 분리되어 있어 비즈니스 미팅이나 3~4인 일행 동반 체류에 적합합니다.',
      },
      {
        id: 'okada-faq-2',
        category: '오카다 마닐라',
        question: '오아시스를 통해 오카다 마닐라 프리룸과 공항 픽업을 이용할 수 있나요?',
        answer:
          '네. 오아시스 공식 에이전시는 사전 상담 시 여정과 이용 기준에 맞춘 5성급 프리룸 바우처 및 공항 니노이 아키노 국제공항(NAIA) 패스트트랙·전용 차량 픽업 서비스를 함께 설계해 드립니다.',
      },
      {
        id: 'okada-faq-3',
        category: '오카다 마닐라',
        question: '오카다 마닐라에서 한국어 응대와 환전·정산 지원이 가능한가요?',
        answer:
          '오아시스 한국인 전담 매니저가 현지에 상주하며 객실 체크인, VIP 살롱 배정, 식음료 주문 및 투명한 정산 안내까지 전 일정을 한국어로 밀착 지원합니다.',
      },
    ],
    relatedPostKeywords: ['오카다', 'okada', '선미', '디럭스룸', '빅트리', 'magic'],
  },

  'solaire': {
    slug: 'solaire',
    casinoId: 'solaire-resort',
    name: '솔레어 리조트 & 카지노',
    englishName: 'Solaire Resort & Casino Manila',
    regionLabel: '마닐라 엔터테인먼트 시티',
    area: '마닐라',
    heroImage: '/images/spots/spot_item_4.webp',
    heroImageAlt: '마닐라 베이 오션뷰와 스카이타워를 갖춘 솔레어 리조트 앤 카지노 전경',
    hotelRating: '포브스 8년 연속 5성급 (스카이타워)',
    airportDistance: '마닐라 국제공항(NAIA) 차량 약 10분 (최단 접근성)',
    roomScale: '베이타워 · 스카이타워 올 스위트 800여 객실',
    tableGames: '프리미엄 라이브 테이블 & 솔레어 클럽 하이리밋 존 (400+ 테이블)',
    vipRooms: '솔레어 클럽 프라이빗 살롱 & 스카이 스튜디오 전용 존',
    headline: '마닐라 베이 선셋 오션뷰와 최고 수준의 보안·미식 인프라를 갖춘 정통 5성급 리조트',
    seoTitle: '솔레어 리조트 카지노 VIP 가이드 & 베이·스카이타워 안내 | 오아시스 에이전시',
    seoDescription:
      '포브스 5성급 솔레어 리조트(Solaire Resort) 베이타워·스카이타워 스위트룸, 솔레어 클럽 VIP 살롱, 공항 리무진 픽업 및 오아시스 전용 혜택을 확인하세요.',
    seoKeywords: '솔레어 카지노, 솔레어 마닐라, 솔레어 스카이타워, 솔레어 베이타워, 솔레어 VIP, 오아시스 에이전시',
    summary:
      '마닐라 베이 엔터테인먼트 시티에서 가장 먼저 문을 연 럭셔리 통합 리조트로, 포브스 트래블 가이드 8년 연속 5성급을 획득한 스카이타워와 검증된 하이엔드 VIP 클럽을 운영합니다.',
    overviewParagraphs: [
      '솔레어 리조트 엔터테인먼트 시티(Solaire Resort & Casino)는 마닐라 국제공항에서 차량으로 약 10분 거리에 위치해 입출국 동선이 매우 쾌적한 럭셔리 리조트입니다. 마닐라 베이의 붉은 일몰을 정면으로 감상할 수 있는 오션뷰 객실과 탁 트인 야외 인피니티 풀이 특징입니다.',
      '타워 구성은 합리적인 럭셔리를 지향하는 베이타워(Bay Tower)와 전 객실 스위트급 이상으로 구성된 최고급 스카이타워(Sky Tower)로 나뉩니다. 스카이타워 투숙 및 VIP 클럽 이용 고객에게는 독립된 리셉션과 고속 전용 엘리베이터 동선이 제공됩니다.',
      '오아시스는 솔레어 리조트의 스카이타워 스위트룸 바우처 연계, 공항 전용 픽업, 1:1 한국인 매니저 상주 케어 및 맞춤형 다이닝 크레딧 혜택을 제공하고 있습니다.',
    ],
    oasisBenefits: [
      '스카이타워 프레스티지·시그니처 스위트 및 베이타워 프리룸 우선 배정 안내',
      '마닐라 공항 최단 거리(약 10분) 전용 의전 차량 픽업·샌딩',
      '솔레어 클럽 프라이빗 살롱 안내 및 24시간 한국인 매니저 전담 케어',
      '더 씨어터 앳 솔레어 공연 및 시그니처 레스토랑 예약 컨시어지',
    ],
    features: [
      '포브스 트래블 가이드 8년 연속 5성급 인증 스카이타워',
      '마닐라 베이 오션뷰 파노라마 & 리조트형 대형 인피니티 풀',
      '루이비통, 구찌, 프라다 등 하이엔드 명품 부티크 아케이드 입점',
      '전 세계 셰프들이 운영하는 파인다이닝 & 더 씨어터 극장 시설',
    ],
    diningAndAmenities: [
      '야쿠미(Yakumi) — 도요스 시장 직송 오마카세 정통 일식당',
      '피네스트라(Finestra) — 마닐라 베이 야경이 펼쳐지는 이탈리안 스테이크하우스',
      '워터사이드(Waterside) & 프레쉬(Fresh) 뷔페 — 프리미엄 시푸드 다이닝',
      '솔레어 스파 & 피트니스 웰니스 센터',
    ],
    mapQuery: 'Solaire Resort Entertainment City',
    mapAddress: '1 Aseana Ave, Entertainment City, Parañaque, 1701 Metro Manila, Philippines',
    faqs: [
      {
        id: 'solaire-faq-1',
        category: '솔레어 리조트',
        question: '솔레어 베이타워와 스카이타워 중 어떤 타워를 선택하는 것이 좋나요?',
        answer:
          '접근성과 깔끔한 리조트 휴양을 원하시면 베이타워 디럭스·그랜드 디럭스룸이 적합하며, 독립 로비와 더 넓은 스위트 공간, 조용한 VVIP 프라이버시를 중시하신다면 포브스 5성급 스카이타워를 추천합니다.',
      },
      {
        id: 'solaire-faq-2',
        category: '솔레어 리조트',
        question: '솔레어 리조트에서 오아시스 에이전시를 이용하면 어떤 점이 유리한가요?',
        answer:
          '공항 도착 직후부터 차량 픽업, 체크인, 룸 바우처 확인, 식사 예약 및 VIP 클럽 안내까지 전담 한국인 매니저가 직접 동행해 대기 시간을 줄이고 안전한 일정을 진행하실 수 있습니다.',
      },
    ],
    relatedPostKeywords: ['솔레어', 'solaire', '베이타워', '스카이타워'],
  },

  'city-of-dreams': {
    slug: 'city-of-dreams',
    casinoId: 'city-of-dreams',
    name: '시티 오브 드림즈 마닐라 (COD)',
    englishName: 'City of Dreams Manila',
    regionLabel: '마닐라 엔터테인먼트 시티',
    area: '마닐라',
    heroImage: '/images/spots/spot_item_3.webp',
    heroImageAlt: '황금빛 돔 외관과 3대 5성급 호텔이 결합된 시티 오브 드림즈 마닐라 COD 전경',
    hotelRating: '5성급 멀티 브랜드 (Nüwa · Nobu · Hyatt Regency)',
    airportDistance: '마닐라 국제공항(NAIA) 차량 약 10~15분',
    roomScale: '누와 · 노부 · 하얏트 리젠시 총 940여 개 객실',
    tableGames: '모던 VIP 라이브 테이블 · 룰렛 · 전자 테이블 (300+ 테이블)',
    vipRooms: '누와 클럽(Nüwa Club) & 시그니처 VIP 살롱',
    headline: '누와·노부·하얏트 3대 5성급 호텔과 미슐랭급 미식이 집약된 모던 랜드마크 리조트',
    seoTitle: '시티 오브 드림즈 마닐라(COD) 누와·노부·하얏트 VIP 안내 | 오아시스 에이전시',
    seoDescription:
      '누와(Nüwa), 노부(Nobu), 하얏트 리젠시 3대 5성급 호텔이 결합된 시티 오브 드림즈 마닐라(COD) 공식 VIP 에이전시 프리룸 및 다이닝 혜택을 확인하세요.',
    seoKeywords: '시티오브드림즈 마닐라, 마닐라 COD 카지노, COD 누와 호텔, COD 노부 호텔, 마닐라 에이전시',
    summary:
      '황금빛 돔 구조의 시그니처 외관 안에 누와(Nüwa), 노부(Nobu), 하얏트 리젠시 세 개의 5성급 호텔이 통합된 복합 리조트로, 세련된 동선과 최상급 미식 레스토랑으로 높은 만족도를 자랑합니다.',
    overviewParagraphs: [
      '시티 오브 드림즈 마닐라(City of Dreams Manila, 이하 COD)는 엔터테인먼트 시티의 관문에 위치한 글로벌 복합 리조트입니다. 최상위 럭셔리 브랜드 누와(Nüwa), 세계적인 셰프 노부 마츠히사의 부티크 호텔 노부(Nobu), 비즈니스·휴양 밸런스가 뛰어난 하얏트 리젠시(Hyatt Regency)를 한 곳에서 누릴 수 있습니다.',
      'COD 내부에는 울프강 스테이크하우스, 히데마사, 모던테이블 082, 징팅 등 한국인 고객 선호도가 매우 높은 하이엔드 레스토랑이 대거 입점해 있어 숙박·다이닝·엔터테인먼트를 실내 동선만으로 쾌적하게 이용할 수 있습니다.',
      '오아시스는 COD 신규 및 기존 회원을 위한 추가 프리룸 프로모션, 롤링 정산 지원, 전용 캐셔 및 VIP 라운지 안내를 체계적으로 제공합니다.',
    ],
    oasisBenefits: [
      '누와(Nüwa)·노부(Nobu)·하얏트 리젠시 객실 취향별 무료 프리룸 배정',
      'COD 신규 방문 및 기존 회원 대상 추가 숙박·롤링 프로모션 안내',
      '울프강 스테이크하우스·히데마사·징팅 등 리조트 내 인기 다이닝 예약 대행',
      '24시간 한국인 전담 매니저 배정 및 공항 전용 픽업·샌딩 서비스',
    ],
    features: [
      '누와·노부·하얏트 3개 5성급 호텔 브랜드가 결합된 콤팩트한 실내 동선',
      '누와 마닐라 포브스 5성급 연속 수상 및 프라이빗 스파·수영장',
      '드림플레이(DreamPlay) 테마파크 및 고급 라운지 센터 스테이지',
      '울프강·히데마사 등 마닐라 최고 수준의 파인다이닝 집합체',
    ],
    diningAndAmenities: [
      '울프강 스테이크하우스(Wolfgang’s Steakhouse) — 드라이에이징 뉴욕 정통 스테이크',
      '히데마사(Hidemasa) — 하이엔드 가이세키·오마카세 일식 다이닝',
      '징팅(Jing Ting) & 모던테이블 082 — 북경오리·광둥요리 및 모던 코리안 다이닝',
      '크리스탈 드래곤(Crystal Dragon) — 프리미엄 중식 파인다이닝',
    ],
    mapQuery: 'City of Dreams Manila',
    mapAddress: 'Asean Avenue corner Roxas Boulevard, Entertainment City, Parañaque, 1701 Metro Manila',
    faqs: [
      {
        id: 'cod-faq-1',
        category: '시티오브드림즈 COD',
        question: 'COD 내 누와, 노부, 하얏트 호텔 중 어디가 가장 인기가 많나요?',
        answer:
          '조용하고 고급스러운 최상위 객실·스파 경험을 원하시면 누와(Nüwa), 트렌디한 부티크 감성과 노부 다이닝을 즐기시려면 노부(Nobu), 효율적인 가성비와 가족·동반 여행 수영장 이용을 중시하시면 하얏트 리젠시를 가장 많이 선택하십니다.',
      },
      {
        id: 'cod-faq-2',
        category: '시티오브드림즈 COD',
        question: 'COD 리조트의 장점은 무엇인가요?',
        answer:
          '다른 초대형 리조트에 비해 객실에서 카지노 플로어, 울프강·히데마사 같은 핵심 레스토랑으로 이어지는 동선이 콤팩트하고 직관적이어서 이동 피로도가 매우 낮습니다.',
      },
    ],
    relatedPostKeywords: ['시티오브드림', 'cod', '누와', '노부', '울프강', '히데마사', '징팅', '모던테이블'],
  },

  'newport-world': {
    slug: 'newport-world',
    casinoId: 'newport-world-resorts',
    name: '뉴포트 월드 리조트',
    englishName: 'Newport World Resorts Manila',
    regionLabel: '마닐라 공항 제3터미널 맞은편 (뉴포트 시티)',
    area: '마닐라',
    heroImage: '/images/spots/spot_item_5.webp',
    heroImageAlt: '마닐라 공항 3터미널과 보행 브릿지로 연결된 뉴포트 월드 리조트 전경',
    hotelRating: '5성급 글로벌 체인 단지 (Marriott · Hilton · Okura · Sheraton)',
    airportDistance: '마닐라 공항 제3터미널 도보 브릿지(Runway Manila) 약 5분',
    roomScale: '메리어트·힐튼·쉐라톤·오쿠라 등 5개 특급 호텔 통합 단지',
    tableGames: 'VIP 전용 테이블 게임 및 맥심·겐팅 클럽 라운지',
    vipRooms: '맥심 VIP 클럽(Maxim Club) & 겐팅 VIP 살롱',
    headline: '마닐라 공항 제3터미널 도보 직결, 최단 동선의 5성급 글로벌 체인 리조트 타운',
    seoTitle: '뉴포트 월드 리조트 VIP 안내 · 공항 3터미널 직결 카지노 | 오아시스 에이전시',
    seoDescription:
      '마닐라 공항 제3터미널 도보 브릿지 직결 뉴포트 월드 리조트(메리어트·힐튼·오쿠라·쉐라톤) VIP 클럽 및 단기 체류 최적화 혜택을 확인하세요.',
    seoKeywords: '뉴포트 월드 리조트, 리조트월드 마닐라, 마닐라 메리어트 카지노, 마닐라 힐튼, 오쿠라 마닐라',
    summary:
      '마닐라 국제공항 제3터미널(NAIA T3)과 에어컨 완비 보행 브릿지 ‘런웨이 마닐라(Runway Manila)’로 바로 연결되어 교통 체증 없이 도보 5분 만에 도착할 수 있는 정통 복합 리조트입니다.',
    overviewParagraphs: [
      '뉴포트 월드 리조트(Newport World Resorts, 구 리조트 월드 마닐라)는 필리핀 최초의 통합 엔터테인먼트 리조트로, 공항 바로 맞은편 뉴포트 시티에 자리잡고 있어 입출국 이동 시간을 획기적으로 줄여줍니다.',
      '단지 안에 메리어트 마닐라, 힐튼 마닐라, 호텔 오쿠라 마닐라, 쉐라톤 마닐라, 홀리데이 인 익스프레스 등 글로벌 5성급 호텔들이 실내 몰과 연결되어 있어 숙소 선택의 폭이 가장 넓습니다. 특히 일본 감성의 정갈한 호스피탈리티를 제공하는 호텔 오쿠라와 비즈니스 라운지가 우수한 메리어트·힐튼이 높은 인기를 얻고 있습니다.',
      '오아시스는 1박 2일·2박 3일 단기 체류 고객이나 비즈니스 출장 일정 고객에게 공항 초근접 동선과 맥심·겐팅 VIP 클럽 혜택, 롤링 정산 및 특급 호텔 바우처를 맞춤 지원합니다.',
    ],
    oasisBenefits: [
      '메리어트 · 오쿠라 · 힐튼 · 쉐라톤 마닐라 VIP 객실 예약 및 프리룸 안내',
      '마닐라 공항 제3터미널 도보 브릿지 및 타 터미널 전용 차량 빠른 픽업',
      '단기 비즈니스·주말 체류 일정에 최적화된 1:1 매니저 의전 케어',
      '뉴포트 퍼포밍 아츠 씨어터 공연 · 옥토버페스트 등 시즌 이벤트 VIP 티켓 지원',
    ],
    features: [
      '마닐라 공항 3터미널과 직결되는 Runway Manila 전용 스카이 브릿지',
      '메리어트·힐튼·오쿠라·쉐라톤 등 5개 글로벌 체인 호텔 집약 단지',
      '뉴포트 몰 쇼핑 스트리트, 멀티플렉스 영화관 및 대극장 완비',
      '마카티·BGC 업무지구와 스카이웨이(Skyway)로 15분 내 빠른 이동',
    ],
    diningAndAmenities: [
      '호텔 오쿠라 마닐라(Hotel Okura) — 일식 파인다이닝 야마부키(Yamazato) & 히노키 욕조 객실',
      '크루 스테이크하우스 & 메리어트 카페(Marriott Café)',
      '힐튼 마닐라 쿠시나(Kusina) & 매디슨 라운지',
      '뉴포트 몰 내 다양한 한식당, 일식당, 면세·리테일 숍',
    ],
    mapQuery: 'Newport World Resorts Manila',
    mapAddress: 'Newport Blvd, Newport City, Pasay, 1309 Metro Manila, Philippines',
    faqs: [
      {
        id: 'newport-faq-1',
        category: '뉴포트 월드 리조트',
        question: '마닐라 공항 제3터미널에서 뉴포트 월드 리조트까지 정말 걸어서 갈 수 있나요?',
        answer:
          '네. 제3터미널 4층에서 에어컨이 가동되는 전용 보행교 런웨이 마닐라(Runway Manila)를 통해 약 5분이면 뉴포트 시티와 메리어트·오쿠라 호텔로 안전하게 바로 연결됩니다. 1·2터미널 이용 시에도 오아시스 전용 차량 픽업을 지원합니다.',
      },
      {
        id: 'newport-faq-2',
        category: '뉴포트 월드 리조트',
        question: '뉴포트 월드 단지 내 호텔 중 추천 기준이 있나요?',
        answer:
          '깔끔한 모던 비즈니스 스타일과 카지노 직접 접근성을 중시하시면 메리어트 마닐라 또는 힐튼 마닐라를, 조용하고 정갈한 일본식 특급 서비스와 히노키 욕조 휴식을 원하시면 호텔 오쿠라 마닐라를 추천합니다.',
      },
    ],
    relatedPostKeywords: ['뉴포트', 'newport', '메리어트', '힐튼', '오쿠라', '옥토버페스트', 'afc'],
  },

  'westside-city': {
    slug: 'westside-city',
    casinoId: 'westside-city',
    name: '웨스트사이드시티 리조트',
    englishName: 'Westside City Resorts World Manila',
    regionLabel: '마닐라 엔터테인먼트 시티',
    area: '마닐라',
    heroImage: '/images/spots/spot_item_8.webp',
    heroImageAlt: '마닐라 엔터테인먼트 시티 웨스트사이드시티 리조트 5성급 복합 카지노 리조트 전경',
    hotelRating: '5성급 차세대 통합 리조트 (New Landmark)',
    airportDistance: '마닐라 니노이 아키노 국제공항(NAIA) 차량 약 10~15분',
    roomScale: '다수 글로벌 럭셔리 호텔 브랜드 및 하이엔드 스위트 타워 구성',
    tableGames: '신규 하이리밋 VIP 살롱 · 인터내셔널 라이브 테이블 라운지',
    vipRooms: '웨스트사이드시티 프라이빗 VIP 살롱 · 단독 룸 1:1 전담 배정',
    headline: '마닐라 엔터테인먼트 시티의 새로운 기준을 여는 차세대 5성급 복합 카지노 리조트',
    seoTitle: '웨스트사이드시티 리조트 VIP 가이드 · 엔터테인먼트 시티 신규 랜드마크 | 오아시스 에이전시',
    seoDescription:
      '마닐라 엔터테인먼트 시티 차세대 초특급 복합 리조트 웨스트사이드시티 리조트(Westside City) VIP 프리룸·살롱·공항 픽업 공식 안내를 확인하세요.',
    seoKeywords: '웨스트사이드시티 리조트, 웨스트사이드 시티 리조트, 마닐라 신규 카지노, 엔터테인먼트 시티 리조트, 오아시스 에이전시',
    summary:
      '오카다 마닐라, 솔레어 리조트와 함께 마닐라 베이 엔터테인먼트 시티의 중심 축을 이루는 차세대 대형 복합 리조트 프로젝트입니다. 최신식 게이밍 인프라와 그랜드 오페라 하우스·미식 아케이드를 함께 즐길 수 있습니다.',
    overviewParagraphs: [
      '웨스트사이드시티 리조트(Westside City Resorts World Manila)는 마닐라 엔터테인먼트 시티에 조성되는 최신 대형 복합 엔터테인먼트 단지로, 글로벌 럭셔리 호텔 체인과 대규모 카지노 플로어, 대극장 및 리조트 시설이 결합된 랜드마크입니다.',
      '오카다 마닐라·솔레어·시티오브드림즈와 차량 5~10분 거리의 핵심 입지에 위치해 기존 엔터테인먼트 시티 투어 동선과 완벽하게 연계되며, 최신 설계 기반의 쾌적한 객실과 프라이빗 VIP 살롱 환경을 제공합니다.',
      '오아시스 공식 VIP 에이전시는 웨스트사이드시티 리조트를 포함한 마닐라 주요 PAGCOR 라이선스 리조트 파트너십을 통해 공항 패스트트랙 입국 의전, 전용 차량 픽업, VIP 룸 바우처 및 24시간 한국인 매니저 전담 케어를 지원합니다.',
    ],
    oasisBenefits: [
      '웨스트사이드시티 리조트 및 인근 엔터테인먼트 시티 5성급 스위트 프리룸 연계 안내',
      '마닐라 국제공항(NAIA) 도착 패스트트랙 및 알파드 전용 리무진 픽업·샌딩',
      'VIP 프라이빗 살롱 이용 및 24시간 한국인 전담 매니저 1:1 밀착 케어',
      '오카다·솔레어·COD 등 인접 복합 리조트 통합 이동·다이닝 컨시어지 지원',
    ],
    features: [
      '엔터테인먼트 시티 마닐라 베이 핵심 입지 및 최신식 5성급 호스피탈리티 인프라',
      '대규모 그랜드 오페라 하우스 및 엔터테인먼트 몰·쇼핑 아케이드 연계',
      '하이롤러 VIP 고객을 위한 프라이빗 살롱과 독립 동선 설계',
      'PAGCOR 정식 라이선스 기반의 투명하고 안전한 통합 리조트 환경',
    ],
    diningAndAmenities: [
      '인터내셔널 파인다이닝 · 아시안 시그니처 레스토랑 및 VIP 전용 라운지',
      '엔터테인먼트 시티 브로드웨이 스타일 대극장 및 럭셔리 쇼핑 블러바드',
      '리조트 내 프라이빗 스파, 야외 풀 데크 및 피트니스 센터',
      '오카다·솔레어·COD 차량 5분 인접 마닐라 베이 관광 인프라',
    ],
    mapQuery: 'Westside City Resorts World Manila',
    mapAddress: 'Entertainment City, Parañaque, Metro Manila, Philippines',
    faqs: [
      {
        id: 'westside-faq-1',
        category: '웨스트사이드시티 리조트',
        question: '웨스트사이드시티 리조트는 마닐라 어느 지역에 위치해 있나요?',
        answer:
          '오카다 마닐라, 솔레어 리조트, 시티오브드림즈가 밀집한 마닐라 엔터테인먼트 시티(Parañaque)에 위치하며, 마닐라 국제공항(NAIA)에서 차량으로 약 10~15분 거리로 접근성이 매우 뛰어납니다.',
      },
      {
        id: 'westside-faq-2',
        category: '웨스트사이드시티 리조트',
        question: '오아시스 에이전시를 통해 마닐라 주요 리조트들과 함께 비교 예약이 가능한가요?',
        answer:
          '네. 오아시스는 오카다 마닐라, 솔레어 리조트, 시티오브드림즈 마닐라, 뉴포트월드 리조트 및 웨스트사이드시티 리조트 관련 최신 오픈 일정·프리룸 조건·공항 픽업 의전을 24시간 맞춤 비교해 드립니다.',
      },
    ],
    relatedPostKeywords: ['웨스트사이드', '웨스트사이트', 'westside', '엔터테인먼트 시티', '마닐라'],
  },

  'clark-hann': {
    slug: 'clark-hann',
    casinoId: 'hann-casino-clark',
    name: '클락 한 카지노 리조트',
    englishName: 'Hann Casino Resort Clark',
    regionLabel: '클락 경제자유구역 (Clark Freeport Zone)',
    area: '클락',
    heroImage: '/images/spots/spot_item_6.webp',
    heroImageAlt: '필리핀 클락 경제자유구역 한 카지노 리조트 스위소텔과 메리어트 호텔 전경',
    hotelRating: '5성급 통합 리조트 (Swissôtel Clark · Clark Marriott)',
    airportDistance: '클락 국제공항(CRK) 차량 약 10~15분',
    roomScale: '스위소텔 클락 · 클락 메리어트 호텔 직결 단지',
    tableGames: '최신식 라이브 테이블 · VIP 하이리밋 · 전자 테이블 라운지',
    vipRooms: '한 VIP 전용 프라이빗 살롱 (한국인 전담 매니저 상주)',
    headline: '최상급 치안의 클락 경제자유구역, 명문 골프와 5성급 스위트 휴식을 결합한 프리미엄 리조트',
    seoTitle: '클락 한 카지노 리조트 VIP 가이드 & 골프·스위트룸 혜택 | 오아시스 에이전시',
    seoDescription:
      '필리핀 클락 자유경제구역 대표 5성급 복합 리조트 한 카지노(Hann Casino Resort) 스위소텔·메리어트 직결 객실, VIP 살롱 및 골프 투어 연계 혜택을 안내합니다.',
    seoKeywords: '클락 한 카지노, 한 리조트 클락, 클락 카지노 에이전시, 클락 골프 투어, 클락 스위소텔',
    summary:
      '필리핀 최고의 치안 수준을 자랑하는 클락 경제자유구역(Clark Freeport Zone)의 핵심 랜드마크로, 클락 메리어트 및 스위소텔 클락과 직통 연결되어 쾌적한 게이밍과 명문 골프 투어를 동시에 즐기실 수 있습니다.',
    overviewParagraphs: [
      '한 카지노 리조트 클락(Hann Casino Resort Clark)은 과거 미 공군 기지였던 클락 프리포트 존 내에 조성된 최신식 5성급 복합 리조트입니다. 마닐라 도심의 교통 혼잡에서 벗어나 조용하고 안전한 환경에서 휴양, 비즈니스, 골프 라운딩을 함께 즐기려는 VIP 고객들에게 최적의 선택지입니다.',
      '글로벌 5성급 호텔인 클락 메리어트 호텔(Clark Marriott Hotel)과 스위소텔 클락(Swissôtel Clark)이 카지노 리조트와 건물 내부로 바로 이어져 이동이 편리하며, 최근 확장 오픈한 신규 VIP 프라이빗 살롱에서는 한국인 고객 맞춤 전용 테이블과 휴식 공간이 제공됩니다.',
      '오아시스는 클락 한 카지노 이용 고객을 위해 클락 국제공항(CRK) 전용 차량 픽업, 스위소텔·메리어트 스위트 프리룸 지원, 미모사·썬밸리·코리아CC·프라데라 등 인근 명문 골프장 부킹까지 원스톱 패키지로 안내합니다.',
    ],
    oasisBenefits: [
      '스위소텔 클락 · 클락 메리어트 스위트룸 프리룸 지원 및 조기 체크인 협의',
      '확장 오픈한 한 카지노 신규 VIP 프라이빗 살롱 우선 배정 안내',
      '미모사 플러스·선밸리·FA코리아CC 등 클락 명문 골프장 18홀 부킹 연계',
      '클락 국제공항(CRK) 전용 의전 차량 픽업 및 마닐라-클락 구간 리무진 이동 지원',
    ],
    features: [
      '클락 경제자유구역(CFZ) 내 24시간 철저한 보안·치안 인프라',
      '클락 메리어트 · 스위소텔 클락 5성급 호텔 직접 연결',
      '차량 5~15분 거리의 클락 명문 골프 클럽 다수 밀집',
      '한식당·인터내셔널 뷔페·프라이빗 바 등 한국인 친화 다이닝 환경',
    ],
    diningAndAmenities: [
      '고우(Gou) 한식 파인다이닝 & 마켓 플레이스 바이 스위소텔',
      '스물리(Smoki Moto) 클락 메리어트 루프탑 스테이크·일식 레스토랑',
      '미모사 플러스(Mimosa Plus) · 클락 썬밸리 CC 차량 5~10분 인접',
      '더 스파 클락 및 야외 리조트 수영장',
    ],
    mapQuery: 'Hann Casino Resort Clark',
    mapAddress: 'M.A. Roxas Highway, Clark Freeport Zone, Pampanga 2023, Philippines',
    faqs: [
      {
        id: 'hann-faq-1',
        category: '클락 한 카지노',
        question: '마닐라 리조트와 비교했을 때 클락 한 카지노의 가장 큰 장점은 무엇인가요?',
        answer:
          '클락 경제자유구역 특유의 한적한 자연환경과 뛰어난 치안, 공항에서 10분 이내의 쾌적한 교통, 그리고 차량 10분 이내 거리에 위치한 명문 골프장과 리조트를 결합해 여유롭게 즐길 수 있다는 점이 가장 큰 장점입니다.',
      },
      {
        id: 'hann-faq-2',
        category: '클락 한 카지노',
        question: '클락 한 카지노와 골프 투어를 함께 예약할 수 있나요?',
        answer:
          '네. 오아시스 VIP 컨시어지를 통해 스위소텔·메리어트 숙박 및 한 카지노 VIP 살롱 이용과 함께 미모사 플러스, 선밸리, FA코리아CC 등 클락 주요 골프장 티타임과 전용 차량 이동을 원스톱으로 연계해 드립니다.',
      },
    ],
    relatedPostKeywords: ['클락', '한 카지노', '한카지노', 'hann', '골프'],
  },
};

export const RESORT_LIST: ResortDetailInfo[] = [
  RESORTS_DATA['okada-manila'],
  RESORTS_DATA['solaire'],
  RESORTS_DATA['city-of-dreams'],
  RESORTS_DATA['newport-world'],
  RESORTS_DATA['westside-city'],
  RESORTS_DATA['clark-hann'],
];

export const FOOTER_RESORT_LIST: { slug: ResortSlug; name: string }[] = [
  { slug: 'okada-manila', name: '오카다 마닐라' },
  { slug: 'solaire', name: '솔레어 리조트' },
  { slug: 'city-of-dreams', name: '시티오브드림즈 마닐라' },
  { slug: 'newport-world', name: '뉴포트월드 리조트' },
  { slug: 'westside-city', name: '웨스트사이드시티 리조트' },
];
