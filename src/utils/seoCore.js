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

export const DEFAULT_SITE_SEO_TITLE =
  '마닐라 에이전시 추천·비교 | 오아시스 에이전시 공식 VIP 가이드';

export const DEFAULT_SITE_SEO_DESCRIPTION =
  '마닐라 에이전시 오아시스 공식 가이드. 필리핀 마닐라 카지노 오카다·솔레어·COD·뉴포트 공항 픽업·프리룸·1:1 전담 케어 제공.';

/**
 * Ensures homepage meta/OG description stays strictly within Naver's 80-character limit
 */
export function normalizeSiteSeoDescription(rawDesc = '', maxLen = MAX_SITE_SEO_DESCRIPTION_LENGTH) {
  const cleaned = String(rawDesc || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return DEFAULT_SITE_SEO_DESCRIPTION;
  if (cleaned.length <= maxLen) return cleaned;

  // Upgrade legacy default descriptions cleanly without awkward truncation
  if (
    cleaned.includes('필리핀 마닐라&클락 리조트 공식 VIP 에이전트') ||
    cleaned.includes('오아시스 에이전시 - 필리핀 마닐라·클락 공식 VIP')
  ) {
    return DEFAULT_SITE_SEO_DESCRIPTION;
  }

  return formatSeoDescription(cleaned, '', DEFAULT_SITE_SEO_DESCRIPTION, 50, Math.min(maxLen, 78));
}

/**
 * Builds descriptive, non-repetitive image alt text from post title, category, resort hint, and caption
 */
export function buildSemanticImageAlt({
  title = '',
  category = '',
  resortHint = '',
  summary = '',
  caption = '',
  index = 0,
} = {}) {
  const cleanCaption = stripMarkupForMeta(caption);
  if (cleanCaption && cleanCaption.length >= 4) {
    return cleanCaption.slice(0, 120);
  }
  const cleanTitle = stripMarkupForMeta(title) || `${BRAND_NAME} VIP 가이드`;
  const cleanResort = stripMarkupForMeta(resortHint);
  const cleanCategory = stripMarkupForMeta(category);
  const roleLabels = [
    '대표 전경 및 핵심 포인트',
    '시설 및 이용 환경 안내',
    '세부 혜택 및 공간 구성',
    '현장 가이드 및 위치 정보',
    '추가 안내 및 체크포인트',
    '이용 팁 및 참고 자료',
  ];
  const role = roleLabels[index % roleLabels.length];
  const parts = [cleanTitle];
  if (cleanResort && !cleanTitle.includes(cleanResort)) {
    parts.push(cleanResort);
  }
  if (cleanCategory && !cleanTitle.includes(cleanCategory)) {
    parts.push(cleanCategory);
  }
  parts.push(role);
  const joined = parts.join(' — ');
  if (joined.length <= 125) return joined;
  const fallbackSnippet = stripMarkupForMeta(summary).slice(0, 40);
  return fallbackSnippet && !cleanTitle.includes(fallbackSnippet)
    ? `${cleanTitle.slice(0, 75)} ${fallbackSnippet}`.trim()
    : cleanTitle.slice(0, 110);
}

/**
 * Curated, article-specific FAQs for core "마닐라 에이전시" guides
 * Rendered visibly on the post detail page AND emitted as FAQPage JSON-LD
 */
export const CORE_GUIDE_FAQS = {
  'manila-casino-agency-complete-guide-resort-airport-rates': [
    {
      question: '마닐라 에이전시 이용 시 일반 여행사 패키지와 가장 큰 차이는 무엇인가요?',
      answer:
        '일반 패키지는 정해진 단체 일정과 호텔 요금을 그대로 부담하지만, 마닐라 에이전시(오아시스)는 PAGCOR 라이선스 제휴 리조트(오카다·솔레어·COD·뉴포트)와의 직통 연계를 통해 5성급 프리룸 조건, 공항 VIP 패스트트랙, 전용 차량 픽업, 1:1 한국인 전담 케어를 맞춤 제공합니다.',
    },
    {
      question: '공항 픽업과 5성급 호텔 프리룸은 어떤 기준으로 제공되나요?',
      answer:
        '방문 일정, 희망 리조트(오카다·솔레어·COD·뉴포트 등), 예상 이용 규모에 따라 5성급 객실 무료 지원(프리룸) 및 마닐라(NAIA) 공항 단독 리무진 픽업 조건이 달라집니다. 출발 전 상담 단계에서 모든 기준과 포함 사항을 투명하게 사전 안내해 드립니다.',
    },
    {
      question: '처음 방문하는 초보자도 마닐라 에이전시를 이용할 수 있나요?',
      answer:
        '네, 만 18세 이상 성인 고객이라면 첫 방문자도 부담 없이 이용하실 수 있습니다. 입국 수속부터 환전·정산 안내, 리조트 내 레스토랑·스파 예약 및 이동 동선까지 현지 전담 매니저가 1:1로 밀착 지원합니다.',
    },
  ],
  'why-manila-casino-agency-cost-benefits-guide': [
    {
      question: '마닐라 카지노 에이전시를 통하면 실제 비용이 절약되나요?',
      answer:
        '직접 예약 시 발생하는 5성급 호텔 숙박비, 공항 이동 교통비, 현지 통역 및 예약 대행 비용을 제휴 조건과 프리룸·픽업 혜택으로 크게 절감할 수 있습니다. 별도의 숨겨진 수수료 없이 사전에 협의된 기준만 적용됩니다.',
    },
    {
      question: '정산 과정은 안전하고 투명하게 이루어지나요?',
      answer:
        '오아시스 에이전시는 13년 현지 직영 무사고 운영 원칙에 따라 이용 종료 즉시 원화·페소·달러 등 고객님이 원하시는 통화로 투명하게 실시간 정산을 진행하며, 개인정보 보호를 철저히 준수합니다.',
    },
    {
      question: '오카다·솔레어·COD·뉴포트 외에 클락 지역도 지원하나요?',
      answer:
        '네, 마닐라 엔터테인먼트 시티와 뉴포트 시티 주요 제휴 리조트는 물론 클락 자유경제구역의 한 카지노 리조트와 골프 투어 연계 컨시어지 서비스도 동일하게 지원합니다.',
    },
  ],
  'manila-casino-agent-vs-agency-comparison': [
    {
      question: '개인 에이전트와 공식 마닐라 에이전시의 차이점은 무엇인가요?',
      answer:
        '개인 에이전트는 1인 운영 특성상 일정 변경, 야간 응대, 비상 상황 대처나 정산 안정성에 한계가 있을 수 있습니다. 반면 오아시스 같은 현지 직영 에이전시는 다수의 전담 한국인 매니저가 24시간 교대 상주하며 체계적인 객실·차량·정산 시스템을 운영합니다.',
    },
    {
      question: '신뢰할 수 있는 마닐라 에이전시를 고르는 체크포인트는 무엇인가요?',
      answer:
        'PAGCOR 라이선스 리조트와의 공식 제휴 여부, 현지 상주 운영 연혁(오아시스 13년 현지 직영), 24시간 실시간 응대 채널, 사전 조건 고지의 투명성, 그리고 실제 이용 절차와 정책 페이지의 명확한 공개 여부를 반드시 확인해야 합니다.',
    },
    {
      question: '일정 도중 리조트를 옮기고 싶을 때도 지원이 가능한가요?',
      answer:
        '네, 마닐라 에이전시 직영 네트워크를 통해 오카다·솔레어·COD·뉴포트 간 객실 이동 및 전용 차량 배차도 현지에서 즉시 조율할 수 있습니다.',
    },
  ],
  'manila-oasis-agency-difference-simultaneous-care': [
    {
      question: '오아시스 에이전시만의 1:1 동시 케어 시스템은 무엇인가요?',
      answer:
        '항공·호텔 예약 담당과 현지 의전·살롱 전담 매니저가 유기적으로 연계되어 공항 입국 패스트트랙부터 차량 이동, 숙소 체크인, 다이닝·스파 예약, 정산까지 대기 시간 없이 동시에 케어하는 시스템입니다.',
    },
    {
      question: '오아시스 에이전시의 운영 경력과 연락 채널은 어떻게 되나요?',
      answer:
        '오아시스 에이전시는 2011년 설립 이래 13년 현지 직영으로 운영되며, 24시간 공식 카카오톡(oasis66), 텔레그램(@oasis46), 공식 이메일(tony530421@gmail.com)을 통해 연중무휴 1:1 상담을 제공합니다.',
    },
    {
      question: '상담 시 개인정보는 어떻게 보호되나요?',
      answer:
        '문의 및 예약에 필요한 최소한의 일정 정보만 확인하며, 이용 종료 후 고객 개인정보는 내부 개인정보처리방침에 따라 안전하게 파기·관리됩니다.',
    },
  ],
};

/**
 * Returns curated FAQs for core Manila agency guide articles (empty array for others)
 */
export function getGuideFaqsForPost(post) {
  if (!post) return [];
  const slug = typeof post === 'string' ? toKebabAscii(post) : getPostSlug(post);
  const direct = CORE_GUIDE_FAQS[slug];
  if (Array.isArray(direct)) return direct;
  const id = typeof post === 'object' && post.id ? String(post.id) : '';
  const mappedSlug = KNOWN_POST_SLUGS[id];
  if (mappedSlug && Array.isArray(CORE_GUIDE_FAQS[mappedSlug])) {
    return CORE_GUIDE_FAQS[mappedSlug];
  }
  return [];
}

