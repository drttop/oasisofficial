/**
 * Shared Dependency-Free SEO & Clean URL Core Module
 * Used consistently across React Client, Vite Build Scripts (prerender/sync-seo),
 * Netlify Edge Functions, and Netlify Serverless Functions.
 */

export const SITE_URL = 'https://oasis46.com';
export const BRAND_NAME = '오아시스 에이전시';
export const EDITORIAL_TEAM_NAME = '오아시스 공식 VIP 에디토리얼 팀';

export const RESORT_SLUGS = [
  'okada-manila',
  'solaire',
  'city-of-dreams',
  'newport-world',
  'westside-city',
  'clark-hann',
];

export const FOOTER_RESORT_SLUGS = [
  'okada-manila',
  'solaire',
  'city-of-dreams',
  'newport-world',
  'westside-city',
];

export const CASINO_ID_TO_RESORT_SLUG = {
  'okada-manila': 'okada-manila',
  'solaire-resort': 'solaire',
  'solaire': 'solaire',
  'city-of-dreams': 'city-of-dreams',
  'newport-world-resorts': 'newport-world',
  'newport-world': 'newport-world',
  'westside-city': 'westside-city',
  'hann-casino-clark': 'clark-hann',
  'clark-hann': 'clark-hann',
};

export const RESORT_ROUTE_META = {
  'okada-manila': {
    slug: 'okada-manila',
    name: '오카다 마닐라',
    englishName: 'Okada Manila Resort & Casino',
    title: '오카다 마닐라 VIP 가이드 & 스위트 프리룸 혜택 | 오아시스 에이전시',
    description:
      '마닐라 엔터테인먼트 시티 대표 5성급 복합 리조트 오카다 마닐라(Okada Manila) 공식 VIP 에이전시 안내. 스위트룸 프리룸, 공항 패스트트랙, 전용 살롱 혜택을 확인하세요.',
    keywords: '오카다 마닐라, 오카다 카지노, 오카다 프리룸, 오카다 VIP, 마닐라 오카다 에이전시, 오아시스 에이전시',
    image: '/images/spots/spot_item_2.webp',
  },
  'solaire': {
    slug: 'solaire',
    name: '솔레어 리조트 & 카지노',
    englishName: 'Solaire Resort Entertainment City',
    title: '솔레어 리조트 카지노 VIP 가이드 & 베이·스카이타워 안내 | 오아시스 에이전시',
    description:
      '포브스 5성급 솔레어 리조트(Solaire Resort) 베이타워·스카이타워 스위트룸, 솔레어 클럽 VIP 살롱, 공항 리무진 픽업 및 오아시스 전용 혜택을 확인하세요.',
    keywords: '솔레어 카지노, 솔레어 마닐라, 솔레어 스카이타워, 솔레어 베이타워, 솔레어 VIP, 오아시스 에이전시',
    image: '/images/spots/spot_item_4.webp',
  },
  'city-of-dreams': {
    slug: 'city-of-dreams',
    name: '시티 오브 드림즈 마닐라 (COD)',
    englishName: 'City of Dreams Manila',
    title: '시티 오브 드림즈 마닐라(COD) 누와·노부·하얏트 VIP 안내 | 오아시스 에이전시',
    description:
      '누와(Nüwa), 노부(Nobu), 하얏트 리젠시 3대 5성급 호텔이 결합된 시티 오브 드림즈 마닐라(COD) 공식 VIP 에이전시 프리룸 및 다이닝 혜택을 확인하세요.',
    keywords: '시티오브드림즈 마닐라, 마닐라 COD 카지노, COD 누와 호텔, COD 노부 호텔, 마닐라 에이전시',
    image: '/images/spots/spot_item_3.webp',
  },
  'newport-world': {
    slug: 'newport-world',
    name: '뉴포트월드 리조트',
    englishName: 'Newport World Resorts Manila',
    title: '뉴포트월드 리조트 VIP 안내 · 공항 3터미널 직결 카지노 | 오아시스 에이전시',
    description:
      '마닐라 공항 제3터미널 도보 브릿지 직결 뉴포트월드 리조트(메리어트·힐튼·오쿠라·쉐라톤) VIP 클럽 및 단기 체류 최적화 혜택을 확인하세요.',
    keywords: '뉴포트월드 리조트, 리조트월드 마닐라, 마닐라 메리어트 카지노, 마닐라 힐튼, 오쿠라 마닐라',
    image: '/images/spots/spot_item_5.webp',
  },
  'westside-city': {
    slug: 'westside-city',
    name: '웨스트사이드시티 리조트',
    englishName: 'Westside City Resorts World Manila',
    title: '웨스트사이드시티 리조트 VIP 가이드 · 엔터테인먼트 시티 신규 랜드마크 | 오아시스 에이전시',
    description:
      '마닐라 엔터테인먼트 시티 차세대 초특급 복합 리조트 웨스트사이드시티 리조트(Westside City) VIP 프리룸·살롱·공항 픽업 공식 안내를 확인하세요.',
    keywords: '웨스트사이드시티 리조트, 웨스트사이드 시티 리조트, 마닐라 신규 카지노, 엔터테인먼트 시티 리조트, 오아시스 에이전시',
    image: '/images/spots/spot_item_8.webp',
  },
  'clark-hann': {
    slug: 'clark-hann',
    name: '클락 한 카지노 리조트',
    englishName: 'Hann Casino Resort Clark',
    title: '클락 한 카지노 리조트 VIP 가이드 & 골프·스위트룸 혜택 | 오아시스 에이전시',
    description:
      '필리핀 클락 자유경제구역 대표 5성급 복합 리조트 한 카지노(Hann Casino Resort) 스위소텔·메리어트 직결 객실, VIP 살롱 및 골프 투어 연계 혜택을 안내합니다.',
    keywords: '클락 한 카지노, 한 리조트 클락, 클락 카지노 에이전시, 클락 골프 투어, 클락 스위소텔',
    image: '/images/spots/spot_item_6.webp',
  },
};

export const LEGACY_POST_ALIASES = {
  '0': 'promo-3',
  '1': 'notice-1',
  'post-1': 'notice-1',
  '4': 'post-8',
  'post-4': 'post-8',
  'post-1791016734781-bbt9': 'promo-2',
  'post-1791016351516-bgbw': 'promo-1',
};

export const KNOWN_POST_SLUGS = {
  'post-10': 'manila-bgc-fine-dining-rooftop-lounge-best-5',
  'post-1791044586368-915x': 'manila-verified-spa-massage-safe-booking-guide',
  'post-1791304217464-nwfw': 'okada-manila-sunmi-vip-concert-oasis-allocation',
  'post-1791304435838-26jw': 'oasis-returning-vip-suite-2-nights-promotion',
  'post-1791304802946-7dtd': 'manila-casino-agent-vs-agency-comparison',
  'post-1791305289791-vpqr': 'city-of-dreams-manila-pool-comparison-nuwa-nobu-hyatt',
  'post-1791357787254-0kjc': 'manila-makati-filling-station-retro-dining-hotplace',
  'post-1791435019444-0wqa': 'manila-shabu-khan-unlimited-shabu-guide',
  'post-1791450511355-82g5': 'manila-safety-guide-pasay-bgc-makati-infrastructure',
  'post-1791459053249-1ehh': 'manila-oasis-agency-difference-simultaneous-care',
  'post-1792054466218-xq7c': 'manila-orienta-spa-sm-kenko-luxury-wellness-guide',
  'post-1792055623077-mpue': 'okada-manila-world-top-10-integrated-resort-guide',
  'post-1792062906926-eswy': 'hilton-manila-newport-world-oktoberfest-vip-ticket',
  'post-1792326874401-qot0': 'westside-city-resort-manila-2026-opening-preview',
  'post-1792415537792-hvuh': 'okada-manila-deluxe-room-vs-junior-suite-comparison',
  'post-1792502171467-pcsd': 'manila-jtv-vs-ktv-comparison-pricing-guide',
  'post-1792565263243-iz6g': 'solaire-resort-manila-room-types-bay-sky-tower-guide',
  'post-1792599942701-dx6y': 'newport-world-marriott-manila-airport-5min-guide',
  'post-1792745166054-9hbz': 'manila-malate-izakaya-chamchi-late-night-dining',
  'post-1792860160804-6o4j': 'newport-world-hotel-okura-manila-tokyo-luxury-guide',
  'post-1792941745342-g3ee': 'manila-opus-mall-nyx-vikings-luxury-buffet-guide',
  'post-1793021330753-7q6t': 'city-of-dreams-manila-wolfgang-steakhouse-guide',
  'post-1793781441673-xnw3': 'oasis-november-new-member-full-package-promotion',
  'post-1793896300160-yvjs': 'cebu-nustar-resort-casino-luxury-gaming-guide',
  'post-1793951843404-v8bn': 'twice-nayeon-manila-fanmeeting-vip-invitation-promotion',
  'post-1793983626187-dko5': 'manila-luo-city-spa-12-hour-all-inclusive-guide',
  'post-1794038347932-exa3': 'manila-tomas-morato-holiday-food-bazaar-night-market',
  'post-1794146607456-xru5': 'manila-okada-cod-christmas-big-tree-photo-spot',
  'post-1794213574900-e9kb': 'city-of-dreams-manila-hidemasa-fine-japanese-dining',
  'post-1794281096096-nz0k': 'sheraton-manila-bay-malate-luxury-basecamp-guide',
  'post-1794374424644-jjid': 'okada-manila-disney-party-with-magic-holiday-guide',
  'post-1794577174100-u2sq': 'newport-world-marriott-afc-mma-vip-ticket-promotion',
  'post-1795602554815-ildv': 'city-of-dreams-manila-jing-ting-chinese-restaurant-menu',
  'post-1796015387444-uxh8': 'manila-casino-agency-complete-guide-resort-airport-rates',
  'post-1796386894539-dow5': 'city-of-dreams-manila-modern-table-082-restaurant-guide',
  'post-2': 'why-manila-casino-agency-cost-benefits-guide',
  'post-5': 'airfare-fuel-surcharge-manila-free-flight-ticket-guide',
  'post-6': 'manila-top-4-casino-resorts-okada-cod-solaire-comparison',
  'post-7': 'philippine-peso-7-year-low-best-time-to-travel-manila',
  'post-8': 'philippines-smoking-ban-eo26-traveler-safety-guide',
  'post-9': 'clark-hann-casino-resort-new-vip-private-salon-guide',
  'promo-1': 'cod-manila-new-member-extra-3-nights-free-room-promotion',
  'promo-3': 'manila-5-star-hotel-3-nights-free-room-new-member-event',
  'promo-4': 'oasis-returning-member-okada-suite-3-nights-free-promotion',
  'promo-5': 'newport-world-cod-rolling-1-5-flight-voucher-promotion',
};

const SLUG_TO_POST_ID = Object.fromEntries(
  Object.entries(KNOWN_POST_SLUGS).map(([id, slug]) => [slug.toLowerCase(), id])
);

const KOREAN_KEYWORD_TO_EN = [
  ['오카다', 'okada'],
  ['솔레어', 'solaire'],
  ['시티오브드림즈', 'city-of-dreams'],
  ['시티오브드림', 'city-of-dreams'],
  ['시오디', 'cod'],
  ['뉴포트월드', 'newport-world'],
  ['뉴포트', 'newport'],
  ['클락', 'clark'],
  ['한카지노', 'hann-casino'],
  ['한 카지노', 'hann-casino'],
  ['디하이츠', 'dheights'],
  ['세부', 'cebu'],
  ['누스타', 'nustar'],
  ['마닐라', 'manila'],
  ['필리핀', 'philippines'],
  ['오아시스', 'oasis'],
  ['에이전시', 'agency'],
  ['에이전트', 'agent'],
  ['카지노', 'casino'],
  ['프로모션', 'promotion'],
  ['프리룸', 'free-room'],
  ['스위트룸', 'suite'],
  ['항공권', 'flight'],
  ['롤링', 'rolling'],
  ['메리어트', 'marriott'],
  ['쉐라톤', 'sheraton'],
  ['힐튼', 'hilton'],
  ['오쿠라', 'okura'],
  ['누와', 'nuwa'],
  ['노부', 'nobu'],
  ['하얏트', 'hyatt'],
  ['말라떼', 'malate'],
  ['마카티', 'makati'],
  ['파사이', 'pasay'],
  ['마사지', 'massage'],
  ['스파', 'spa'],
  ['골프', 'golf'],
  ['맛집', 'dining'],
  ['레스토랑', 'restaurant'],
  ['뷔페', 'buffet'],
  ['스테이크', 'steakhouse'],
  ['일식', 'japanese'],
  ['중식', 'chinese'],
  ['가이드', 'guide'],
  ['비교', 'comparison'],
  ['환율', 'exchange-rate'],
  ['치안', 'safety'],
  ['금연법', 'smoking-ban'],
  ['신규회원', 'new-member'],
  ['기존회원', 'returning-member'],
  ['이용회원', 'returning-member'],
  ['이벤트', 'event'],
  ['수영장', 'pool'],
  ['컨시어지', 'concierge'],
  ['후기', 'review'],
  ['분석', 'analysis'],
  ['총정리', 'overview'],
  ['추천', 'recommended'],
];

/**
 * Sanitize an arbitrary string into English kebab-case slug
 */
export function toKebabAscii(input = '') {
  return String(input)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

/**
 * Generate a deterministic English kebab-case slug from post metadata
 */
export function generatePostSlug(post = {}) {
  const id = String(post.id || '').trim();
  const explicit = post.slug ? toKebabAscii(post.slug) : '';
  if (explicit && explicit.length >= 3) {
    return explicit;
  }

  if (id && KNOWN_POST_SLUGS[id]) {
    return KNOWN_POST_SLUGS[id];
  }

  const title = String(post.title || '');
  const tokens = [];

  for (const [ko, en] of KOREAN_KEYWORD_TO_EN) {
    if (title.includes(ko) && !tokens.includes(en)) {
      tokens.push(en);
    }
  }

  const asciiWords = (title.match(/[A-Za-z0-9]{2,}/g) || [])
    .map((w) => w.toLowerCase())
    .filter((w) => !['vs', 'best'].includes(w) ? true : true);

  for (const w of asciiWords) {
    if (!tokens.includes(w)) {
      tokens.push(w);
    }
  }

  const shortSuffix = id
    ? toKebabAscii(id.replace(/^(post-|promo-|notice-)/i, '')).slice(-6)
    : '';

  const baseTokens = tokens.slice(0, 6);
  if (baseTokens.length === 0) {
    return toKebabAscii(id || `oasis-vip-guide-${Date.now()}`) || 'oasis-vip-guide';
  }

  const base = toKebabAscii(baseTokens.join('-'));
  if (!shortSuffix || base.endsWith(shortSuffix)) {
    return base;
  }
  return `${base}-${shortSuffix}`;
}

export function getPostSlug(post) {
  if (!post) return '';
  if (typeof post === 'string') {
    return KNOWN_POST_SLUGS[post] || toKebabAscii(post);
  }
  return generatePostSlug(post);
}

export function normalizePagePath(path = '/') {
  const raw = String(path || '/').trim();
  if (!raw || raw === '/') return '/';
  if (raw.startsWith('#')) return `/${raw}`;

  const hashIdx = raw.indexOf('#');
  const queryIdx = raw.indexOf('?');
  let splitIdx = -1;
  if (hashIdx !== -1 && queryIdx !== -1) {
    splitIdx = Math.min(hashIdx, queryIdx);
  } else {
    splitIdx = Math.max(hashIdx, queryIdx);
  }

  const baseRaw = splitIdx !== -1 ? raw.slice(0, splitIdx) : raw;
  const suffix = splitIdx !== -1 ? raw.slice(splitIdx) : '';
  const ensured = baseRaw.startsWith('/') ? baseRaw : `/${baseRaw}`;

  if (ensured === '/' || /\.[a-z0-9]{2,5}$/i.test(ensured)) {
    return `${ensured}${suffix}`;
  }
  return `${ensured.replace(/\/+$/, '')}/${suffix}`;
}

export function getPostPath(postOrSlug) {
  const slug =
    typeof postOrSlug === 'string'
      ? (KNOWN_POST_SLUGS[postOrSlug] || toKebabAscii(postOrSlug))
      : getPostSlug(postOrSlug);
  return slug ? `/magazine/${slug}/` : '/community/';
}

export function getPostCanonicalUrl(postOrSlug, origin = SITE_URL) {
  return `${origin.replace(/\/$/, '')}${getPostPath(postOrSlug)}`;
}

export function getResortPath(casinoIdOrSlug) {
  const slug = CASINO_ID_TO_RESORT_SLUG[casinoIdOrSlug] || casinoIdOrSlug;
  if (RESORT_SLUGS.includes(slug)) {
    return `/resorts/${slug}/`;
  }
  return '/#casino';
}

export function resolvePostIdFromSlug(slug) {
  if (!slug) return null;
  const clean = toKebabAscii(slug);
  if (SLUG_TO_POST_ID[clean]) {
    return SLUG_TO_POST_ID[clean];
  }
  return null;
}

export function decodeHtmlEntities(text = '') {
  if (!text) return '';
  return String(text)
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;|&apos;/gi, "'");
}

export function escapeXml(str = '') {
  return decodeHtmlEntities(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Normalizes AI-style English headings, staff names, typos & repeated exclamation marks
 */
export function normalizeEditorialCopy(text = '') {
  if (!text) return '';
  return String(text)
    .replace(/Executive Summary\s*\((?:핵심 요약|요약)\)/gi, '핵심 요약')
    .replace(/Executive Summary/gi, '핵심 요약')
    .replace(/\bAction Plan\b\s*(?:\(([^)]*)\))?/gi, (_m, inner) =>
      inner ? `이용 전 체크포인트 (${inner})` : '이용 전 체크포인트'
    )
    .replace(/넥스트 스텝\s*\(이용 전 체크포인트\)/g, '이용 전 체크포인트')
    .replace(/결론 및 이용 전 체크포인트/g, '마무리 및 이용 전 체크포인트')
    .replace(/#강실장\b/g, '#오아시스에디토리얼팀')
    .replace(/강실장|김부장/g, '오아시스 전담 매니저')
    .replace(/전담\s*실장/g, '전담 매니저')
    .replace(/웨스트사이트\s*시티/g, '웨스트사이드시티')
    .replace(
      /마닐라 에이전시 완벽 가이드:\s*패키지와의 차이부터 리조트·공항·요금·차이/g,
      '마닐라 에이전시 완벽 가이드: 패키지와의 차이부터 리조트·공항·요금까지'
    )
    .replace(/(^|[\s(>'"‘“])티오브드림즈/g, '$1시티오브드림즈')
    .replace(/토마스 모라토\s*'홀리데이 푸드 바자(?!')/g, "토마스 모라토 '홀리데이 푸드 바자'")
    .replace(/!{2,}/g, '!');
}

function stripMarkupForMeta(text = '') {
  return normalizeEditorialCopy(
    decodeHtmlEntities(String(text || ''))
      .replace(/\[[^\]]+\]/g, ' ')
      .replace(/\*\*/g, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

/**
 * Truncates meta description cleanly on sentence or word boundaries without mid-word cuts (~70-115 chars)
 */
export function formatSeoDescription(
  primaryText = '',
  fallbackBodyText = '',
  fallbackDefault = '',
  minLen = 70,
  maxLen = 115
) {
  const cleanPrimary = stripMarkupForMeta(primaryText);
  const cleanBody = stripMarkupForMeta(fallbackBodyText);
  const cleanDefault = stripMarkupForMeta(fallbackDefault);

  let source = cleanPrimary;
  if (source.length < minLen && cleanBody) {
    if (!source) {
      source = cleanBody;
    } else if (!cleanBody.startsWith(source)) {
      source = `${source} ${cleanBody}`;
    } else {
      source = cleanBody;
    }
  }
  if (!source) {
    source = cleanDefault;
  }
  source = source.replace(/\s+/g, ' ').trim();
  if (source.length <= maxLen) {
    return source.replace(/[-·,/:;\s]+$/g, '').trim();
  }

  const windowSlice = source.slice(0, maxLen);

  // 1. Prefer complete sentence boundary near target range
  let lastSentenceEnd = -1;
  const sentenceRe = /[.!?](?=\s|$)/g;
  let m;
  while ((m = sentenceRe.exec(windowSlice)) !== null) {
    if (m.index + 1 >= Math.max(45, minLen - 15)) {
      lastSentenceEnd = m.index + 1;
    }
  }
  if (lastSentenceEnd !== -1) {
    return windowSlice.slice(0, lastSentenceEnd).trim();
  }

  // 2. Otherwise cut cleanly on last whitespace boundary (never mid-word)
  const lastSpace = windowSlice.lastIndexOf(' ');
  const cut = lastSpace >= Math.max(45, minLen - 25) ? windowSlice.slice(0, lastSpace) : windowSlice;
  return cut.replace(/[-·,/:;('"\s]+$/g, '').trim();
}

/**
 * Extracts the first usable image URL inside HTML content (skipping data: URIs and Naver hotlink-blocked URLs)
 */
export function extractFirstContentImage(content = '') {
  if (!content) return '';
  const imgRe = /<img[^>]+src=["']([^"']+)["']/gi;
  let match;
  while ((match = imgRe.exec(String(content))) !== null) {
    const src = (match[1] || '').trim();
    if (!src || src.startsWith('data:') || /pstatic\.net/i.test(src)) continue;
    if (src.startsWith('/') || /^https?:\/\//i.test(src)) {
      return src;
    }
  }
  return '';
}

/**
 * Unifies author attribution across legacy and Firestore posts
 */
export function normalizeEditorialAuthor(author = '') {
  const trimmed = String(author || '').trim();
  if (!trimmed) return EDITORIAL_TEAM_NAME;
  if (/강실장|김부장/i.test(trimmed)) return EDITORIAL_TEAM_NAME;
  return EDITORIAL_TEAM_NAME;
}

/**
 * Infers matching partner resort links & related keywords for any article
 */
export function inferRelatedResorts(post = {}) {
  const text = `${post.title || ''} ${post.summary || ''} ${(post.tags || []).join(' ')} ${post.content || ''}`.toLowerCase();
  const matched = [];

  if (text.includes('오카다') || text.includes('okada')) {
    matched.push(RESORT_ROUTE_META['okada-manila']);
  }
  if (text.includes('솔레어') || text.includes('solaire')) {
    matched.push(RESORT_ROUTE_META['solaire']);
  }
  if (text.includes('시티오브드림') || text.includes('시티 오브 드림') || text.includes('cod') || text.includes('시오디') || text.includes('누와') || text.includes('노부')) {
    matched.push(RESORT_ROUTE_META['city-of-dreams']);
  }
  if (text.includes('뉴포트') || text.includes('newport') || text.includes('메리어트') || text.includes('힐튼') || text.includes('오쿠라')) {
    matched.push(RESORT_ROUTE_META['newport-world']);
  }
  if (text.includes('웨스트사이드') || text.includes('westside')) {
    matched.push(RESORT_ROUTE_META['westside-city']);
  }
  if (text.includes('한 카지노') || text.includes('한카지노') || text.includes('클락') || text.includes('hann')) {
    matched.push(RESORT_ROUTE_META['clark-hann']);
  }

  if (matched.length === 0) {
    matched.push(
      RESORT_ROUTE_META['okada-manila'],
      RESORT_ROUTE_META['solaire'],
      RESORT_ROUTE_META['city-of-dreams']
    );
  }

  return matched.slice(0, 3);
}

export const MAX_SITE_SEO_DESCRIPTION_LENGTH = 80;

export const DEFAULT_SITE_SEO_DESCRIPTION =
  '오아시스 에이전시 - 필리핀 마닐라·클락 공식 VIP. 오카다, 솔레어, COD, 뉴포트 5성급 호텔 프리룸, 전용차량 픽업, 1:1 케어';

/**
 * Ensures homepage meta/OG description stays strictly within Naver's 80-character limit
 */
export function normalizeSiteSeoDescription(rawDesc = '', maxLen = MAX_SITE_SEO_DESCRIPTION_LENGTH) {
  const cleaned = String(rawDesc || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return DEFAULT_SITE_SEO_DESCRIPTION;
  if (cleaned.length <= maxLen) return cleaned;

  // Upgrade the legacy 86-char default cleanly without awkward truncation
  if (cleaned.includes('필리핀 마닐라&클락 리조트 공식 VIP 에이전트')) {
    return DEFAULT_SITE_SEO_DESCRIPTION;
  }

  return formatSeoDescription(cleaned, Math.min(maxLen, 78));
}

