import { AppRouteView, FAQItem, PostItem, SiteConfig } from '../types';
import { SITE_CONFIG } from '../config/siteConfig';
import { RESORTS_DATA } from '../data/resortsData';
import { stripFormattingTags } from './postContent';
import { KNOWN_THUMBS } from './knownThumbs';
import {
  BRAND_NAME,
  DEFAULT_SITE_SEO_TITLE,
  EDITORIAL_TEAM_NAME,
  SITE_URL,
  extractFirstContentImage,
  findPostBySlugOrId,
  formatSeoDescription,
  getGuideFaqsForPost,
  getPostCanonicalUrl,
  getPostPath,
  getPostSlug,
  normalizeEditorialAuthor,
  normalizeEditorialCopy,
  normalizeSiteSeoDescription,
} from './slug';

/**
 * Utility to dynamically update meta tags in the document head
 */
export function setMetaTag(nameOrProperty: string, content: string, isProperty = false) {
  if (typeof document === 'undefined') return;

  const attributeName = isProperty ? 'property' : 'name';
  let meta = document.querySelector(`meta[${attributeName}="${nameOrProperty}"]`) as HTMLMetaElement | null;

  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attributeName, nameOrProperty);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

export function removeMetaTag(nameOrProperty: string, isProperty = false) {
  if (typeof document === 'undefined') return;
  const attributeName = isProperty ? 'property' : 'name';
  const meta = document.querySelector(`meta[${attributeName}="${nameOrProperty}"]`);
  if (meta && meta.parentNode) {
    meta.parentNode.removeChild(meta);
  }
}

/**
 * Utility to dynamically update canonical URL link
 */
export function setCanonicalUrl(url: string) {
  if (typeof document === 'undefined') return;

  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

/**
 * Utility to inject or update Schema.org JSON-LD structured data
 */
export function setStructuredData(data: object) {
  if (typeof document === 'undefined') return;

  const existingScripts = Array.from(
    document.head.querySelectorAll('script[type="application/ld+json"]')
  ) as HTMLScriptElement[];

  let script = (document.getElementById('seo-json-ld') as HTMLScriptElement | null) || existingScripts[0] || null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'seo-json-ld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  } else if (!script.id) {
    script.id = 'seo-json-ld';
  }

  for (const el of existingScripts) {
    if (el !== script && el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }

  script.textContent = JSON.stringify(data, null, 2);
}

/**
 * Generates the clean path-based URL (/magazine/{slug}) for a post
 */
export function getPostUrl(postOrId: PostItem | string): string {
  const path = getPostPath(postOrId);
  if (typeof window === 'undefined') return `${SITE_URL}${path}`;
  return `${window.location.origin}${path}`;
}

/**
 * Robust post matching supporting English slugs, direct IDs, numeric IDs, and legacy aliases
 */
export function findPostByIdOrAlias(posts: PostItem[], idOrAlias: string | null): PostItem | undefined {
  return findPostBySlugOrId(posts, idOrAlias);
}

/**
 * Extracts explicit Q&A FAQ pairs from guide post body text when present
 */
export function extractFaqItemsFromPost(post: PostItem): { question: string; answer: string }[] {
  const plain = stripFormattingTags(post.content || '');
  if (!plain) return [];
  const lines = plain
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const items: { question: string; answer: string }[] = [];
  for (let i = 0; i < lines.length - 1; i++) {
    const qMatch = lines[i].match(/^(?:Q[.:]?\s*|질문[.:]?\s*)(.+\?)$/i);
    if (qMatch) {
      const aMatch = lines[i + 1].match(/^(?:A[.:]?\s*|답변[.:]?\s*)?(.+)$/i);
      if (aMatch && aMatch[1].length >= 15) {
        items.push({ question: qMatch[1].trim(), answer: aMatch[1].trim() });
      }
    }
  }
  return items.slice(0, 6);
}

function buildBaseOrganizationNodes(origin: string, siteConfig: SiteConfig, defaultDesc: string) {
  const brandName = siteConfig?.siteName || BRAND_NAME;
  const email =
    !SITE_CONFIG.isPlaceholderValue(siteConfig?.email)
      ? siteConfig.email
      : SITE_CONFIG.contact.email;
  const validPhone =
    !SITE_CONFIG.isPlaceholderValue(siteConfig?.phoneNumber)
      ? siteConfig.phoneNumber
      : !SITE_CONFIG.isPlaceholderValue(SITE_CONFIG.contact.phoneNumber)
      ? SITE_CONFIG.contact.phoneNumber
      : undefined;

  return {
    website: {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name: brandName,
      alternateName: ['오아시스', '오아시스에이전시', 'OASIS VIP AGENCY', 'oasis46'],
      url: `${origin}/`,
      description: defaultDesc,
      inLanguage: 'ko-KR',
      publisher: { '@id': `${origin}/#organization` },
    },
    organization: {
      '@type': ['Organization', 'TravelAgency'],
      '@id': `${origin}/#organization`,
      name: brandName,
      alternateName: ['오아시스', '오아시스에이전시', '마닐라 오아시스에이전시', 'OASIS VIP AGENCY', 'oasis46'],
      url: `${origin}/`,
      logo: {
        '@type': 'ImageObject',
        '@id': `${origin}/#logo`,
        url: `${origin}/logo.jpg`,
        caption: `${brandName} 공식 로고`,
      },
      image: `${origin}/logo.jpg`,
      description: defaultDesc,
      email,
      ...(validPhone ? { telephone: validPhone } : {}),
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Parañaque',
        addressRegion: 'Metro Manila',
        addressCountry: 'PH',
      },
      areaServed: ['KR', 'PH'],
      priceRange: 'VIP Concierge',
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '00:00',
          closes: '23:59',
        },
      ],
      contactPoint: [
        {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          email,
          url: siteConfig?.kakaoUrl || SITE_CONFIG.contact.kakaoUrl,
          ...(validPhone ? { telephone: validPhone } : {}),
          areaServed: ['KR', 'PH'],
          availableLanguage: ['Korean', 'English'],
        },
      ],
      sameAs: [
        siteConfig?.telegramUrl || SITE_CONFIG.contact.telegramUrl,
        siteConfig?.kakaoUrl || SITE_CONFIG.contact.kakaoUrl,
      ],
      knowsAbout: [
        'https://en.wikipedia.org/wiki/Okada_Manila',
        'https://en.wikipedia.org/wiki/Solaire_Resort_%26_Casino',
        'https://en.wikipedia.org/wiki/City_of_Dreams_Manila',
        'https://en.wikipedia.org/wiki/PAGCOR',
        'https://en.wikipedia.org/wiki/Entertainment_City',
      ],
    },
  };
}

/**
 * Updates full SEO metadata, canonical URL, OpenGraph, Twitter Card, and JSON-LD for any clean route
 */
export function applyPageSEO(
  route: AppRouteView,
  post: PostItem | null,
  siteConfig: SiteConfig,
  faqs: FAQItem[] = []
) {
  if (typeof window === 'undefined') return;

  try {
    const origin = SITE_URL;
    const brandName = siteConfig?.siteName || BRAND_NAME;
    const defaultTitle = siteConfig?.seoTitle || DEFAULT_SITE_SEO_TITLE;
    const defaultDesc = normalizeSiteSeoDescription(
      siteConfig?.seoDescription || siteConfig?.subTitle || ''
    );
    const defaultKeywords =
      siteConfig?.seoKeywords ||
      '오아시스 에이전시, 마닐라 오아시스에이전시, 필리핀 카지노, 마닐라 카지노, 클락 카지노, 오카다 마닐라, 솔레어 리조트, COD 카지노, 한 카지노, VIP 에이전시';
    const defaultImage = `${origin}/logo.jpg`;

    const applyCommonTags = (opts: {
      title: string;
      description: string;
      keywords?: string;
      canonicalUrl: string;
      ogType?: string;
      image?: string;
      author?: string;
      publishedTime?: string;
      section?: string;
      isExpired?: boolean;
    }) => {
      const img = opts.image || defaultImage;
      document.title = opts.title;

      const robotsValue = opts.isExpired
        ? 'noindex, follow'
        : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
      const naverRobotsValue = opts.isExpired ? 'noindex, follow' : 'index, follow';

      setMetaTag('robots', robotsValue);
      setMetaTag('googlebot', robotsValue);
      setMetaTag('yeti', naverRobotsValue);
      setMetaTag('naverbot', naverRobotsValue);
      setMetaTag('description', opts.description);
      if (opts.keywords) setMetaTag('keywords', opts.keywords);
      setMetaTag('author', opts.author || EDITORIAL_TEAM_NAME);
      setCanonicalUrl(opts.canonicalUrl);

      setMetaTag('og:title', opts.title, true);
      setMetaTag('og:description', opts.description, true);
      setMetaTag('og:url', opts.canonicalUrl, true);
      setMetaTag('og:type', opts.ogType || 'website', true);
      setMetaTag('og:image', img, true);
      if (img === defaultImage) {
        setMetaTag('og:image:width', '1200', true);
        setMetaTag('og:image:height', '630', true);
      } else {
        removeMetaTag('og:image:width', true);
        removeMetaTag('og:image:height', true);
      }
      setMetaTag('og:image:alt', opts.title, true);
      setMetaTag('og:site_name', brandName, true);
      setMetaTag('application-name', brandName);
      setMetaTag('apple-mobile-web-app-title', brandName);

      if (opts.publishedTime) {
        setMetaTag('article:published_time', opts.publishedTime, true);
        setMetaTag('article:author', opts.author || EDITORIAL_TEAM_NAME, true);
        if (opts.section) setMetaTag('article:section', opts.section, true);
      }

      setMetaTag('twitter:card', 'summary_large_image');
      setMetaTag('twitter:title', opts.title);
      setMetaTag('twitter:description', opts.description);
      setMetaTag('twitter:image', img);
    };

    const baseNodes = buildBaseOrganizationNodes(origin, siteConfig, defaultDesc);

    // 1. Magazine Article Route
    if (route.type === 'magazine' && post) {
      const canonicalUrl = getPostCanonicalUrl(post, origin);
      const cleanPostTitle = normalizeEditorialCopy(post.title || 'VIP 리포트');
      const postTitle = `${cleanPostTitle} | ${brandName}`;
      const cleanBody = post.content ? stripFormattingTags(post.content) : '';
      const rawSummary = post.summary ? stripFormattingTags(post.summary) : '';
      const postDesc = formatSeoDescription(rawSummary, cleanBody, defaultDesc, 70, 115);
      const postKeywords = [...(post.tags || []), post.category || '매거진', brandName].join(', ');
      const isUsableRemoteOrLocal = (src?: string) =>
        Boolean(src && !src.startsWith('data:') && !/pstatic\.net/i.test(src));

      const rawCandidate =
        (isUsableRemoteOrLocal(post.thumbnail) ? post.thumbnail : '') ||
        (Array.isArray(post.images)
          ? post.images.find((img) => typeof img === 'string' && isUsableRemoteOrLocal(img))
          : '') ||
        KNOWN_THUMBS[post.id] ||
        extractFirstContentImage(post.content || '') ||
        '';
      let postImage = rawCandidate || defaultImage;
      if (postImage.startsWith('/')) postImage = `${origin}${postImage}`;

      const isoDate = post.date ? `${post.date}T09:00:00+09:00` : new Date().toISOString();
      const authorName = normalizeEditorialAuthor(post.author);
      const boardName = post.category === '프로모션' ? 'VIP 프로모션' : '매거진';
      const boardUrl = post.category === '프로모션' ? `${origin}/promotions/` : `${origin}/community/`;

      applyCommonTags({
        title: postTitle,
        description: postDesc,
        keywords: postKeywords,
        canonicalUrl,
        ogType: 'article',
        image: postImage,
        author: authorName,
        publishedTime: isoDate,
        section: post.category || '매거진',
        isExpired: Boolean(post.isExpired),
      });

      const guideFaqs = getGuideFaqsForPost(post);
      const rawExtractedFaqs = extractFaqItemsFromPost(post);
      const seenFaqQ = new Set<string>();
      const extractedFaqs = [...guideFaqs, ...rawExtractedFaqs].filter((faq) => {
        const key = String(faq?.question || '').trim();
        if (!key || seenFaqQ.has(key)) return false;
        seenFaqQ.add(key);
        return true;
      });
      const graph: any[] = [
        baseNodes.website,
        baseNodes.organization,
        {
          '@type': ['Article', 'BlogPosting'],
          '@id': `${canonicalUrl}#article`,
          headline: normalizeEditorialCopy(post.title),
          articleSection: post.category || '매거진',
          description: postDesc,
          image: [postImage],
          datePublished: isoDate,
          dateModified: isoDate,
          isPartOf: { '@id': `${origin}/#website` },
          author: {
            '@type': 'Organization',
            '@id': `${origin}/#organization`,
            name: authorName,
          },
          publisher: { '@id': `${origin}/#organization` },
          mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: '홈', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: boardName, item: boardUrl },
            { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
          ],
        },
      ];

      if (extractedFaqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          '@id': `${canonicalUrl}#faq`,
          mainEntity: extractedFaqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        });
      }

      setStructuredData({ '@context': 'https://schema.org', '@graph': graph });
      return;
    }

    // 2. Partner Resort Detail Route (/resorts/:slug)
    if (route.type === 'resort') {
      const resort = RESORTS_DATA[route.slug];
      if (resort) {
        const canonicalUrl = `${origin}/resorts/${resort.slug}/`;
        const resortImage = resort.heroImage.startsWith('/') ? `${origin}${resort.heroImage}` : resort.heroImage;

        applyCommonTags({
          title: resort.seoTitle,
          description: resort.seoDescription,
          keywords: resort.seoKeywords,
          canonicalUrl,
          ogType: 'website',
          image: resortImage,
          author: EDITORIAL_TEAM_NAME,
        });

        setStructuredData({
          '@context': 'https://schema.org',
          '@graph': [
            baseNodes.website,
            baseNodes.organization,
            {
              '@type': 'LodgingBusiness',
              '@id': `${canonicalUrl}#resort`,
              name: resort.name,
              alternateName: resort.englishName,
              url: canonicalUrl,
              image: resortImage,
              description: resort.seoDescription,
              address: {
                '@type': 'PostalAddress',
                streetAddress: resort.mapAddress,
                addressRegion: resort.area === '클락' ? 'Pampanga' : 'Metro Manila',
                addressCountry: 'PH',
              },
            },
            {
              '@type': 'FAQPage',
              '@id': `${canonicalUrl}#faq`,
              mainEntity: resort.faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: { '@type': 'Answer', text: faq.answer },
              })),
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: '홈', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: '제휴 리조트', item: `${origin}/#casino` },
                { '@type': 'ListItem', position: 3, name: resort.name, item: canonicalUrl },
              ],
            },
          ],
        });
        return;
      }
    }

    // 3. Other Clean Standalone Routes
    const routeMetaMap: Record<string, { title: string; desc: string; path: string; crumb: string }> = {
      promotions: {
        title: `VIP 특별 프로모션 & 프리룸 혜택 | ${brandName}`,
        desc: '필리핀 마닐라 오카다·솔레어·COD·뉴포트 및 클락 한 카지노 5성급 호텔 무료 숙박권, 항공권 지원, 롤링 정산 프로모션 안내.',
        path: '/promotions/',
        crumb: '프로모션',
      },
      concierge: {
        title: `VIP 컨시어지 이용절차 & 자주 묻는 질문 | ${brandName}`,
        desc: '사전 상담부터 5성급 호텔 프리룸 예약, 공항 VIP 패스트트랙, 전용 차량 의전 및 24시간 한국인 매니저 케어 이용 절차를 안내합니다.',
        path: '/concierge/',
        crumb: 'VIP 컨시어지 이용절차',
      },
      about: {
        title: `오아시스 에이전시 소개 — ${SITE_CONFIG.operatingYears} | ${brandName}`,
        desc: `${SITE_CONFIG.licenseNumber} 기반 ${SITE_CONFIG.yearsSummary} 필리핀 마닐라·클락 직영 VIP 에이전시 오아시스를 소개합니다.`,
        path: '/about/',
        crumb: '오아시스 소개',
      },
      community: {
        title: `VIP 매거진 & 마닐라·클락 여행 가이드 | ${brandName}`,
        desc: '마닐라 및 클락 카지노 호텔 룸타입 비교, 파인다이닝, 스파, 치안·환율 등 오아시스 에디토리얼 팀의 최신 현지 가이드 아카이브.',
        path: '/community/',
        crumb: '커뮤니티 매거진',
      },
      privacy: {
        title: `개인정보처리방침 | ${brandName}`,
        desc: `${brandName} 공식 웹사이트 개인정보처리방침 및 개인정보 보호책임자 안내 페이지입니다.`,
        path: '/privacy/',
        crumb: '개인정보처리방침',
      },
      terms: {
        title: `이용약관 | ${brandName}`,
        desc: `${brandName} 공식 VIP 컨시어지 및 웹사이트 서비스 이용약관 안내 페이지입니다.`,
        path: '/terms/',
        crumb: '이용약관',
      },
    };

    if (route.type !== 'home' && route.type !== 'magazine' && routeMetaMap[route.type]) {
      const meta = routeMetaMap[route.type];
      const canonicalUrl = `${origin}${meta.path}`;
      applyCommonTags({
        title: meta.title,
        description: meta.desc,
        keywords: defaultKeywords,
        canonicalUrl,
        ogType: 'website',
        image: defaultImage,
        author: EDITORIAL_TEAM_NAME,
      });

      const graph: any[] = [
        baseNodes.website,
        baseNodes.organization,
        {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: meta.title,
          description: meta.desc,
          isPartOf: { '@id': `${origin}/#website` },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: '홈', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: meta.crumb, item: canonicalUrl },
          ],
        },
      ];

      if (route.type === 'concierge' && faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          '@id': `${canonicalUrl}#faq`,
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        });
      }

      setStructuredData({ '@context': 'https://schema.org', '@graph': graph });
      return;
    }

    // 4. Default Home Page SEO (/)
    const canonicalHomeUrl = `${origin}/`;
    applyCommonTags({
      title: defaultTitle,
      description: defaultDesc,
      keywords: defaultKeywords,
      canonicalUrl: canonicalHomeUrl,
      ogType: 'website',
      image: defaultImage,
      author: SITE_CONFIG.representative || brandName,
    });

    const homeGraph: any[] = [baseNodes.website, baseNodes.organization];
    if (faqs.length > 0) {
      homeGraph.push({
        '@type': 'FAQPage',
        '@id': `${canonicalHomeUrl}#faq`,
        mainEntity: faqs.slice(0, 6).map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      });
    }

    setStructuredData({ '@context': 'https://schema.org', '@graph': homeGraph });
  } catch (err) {
    console.warn('Failed to apply SEO meta tags:', err);
  }
}

/**
 * Backward-compatible wrapper preserving applySEO(post, siteConfig) callers
 */
export function applySEO(post: PostItem | null, siteConfig: SiteConfig) {
  const route: AppRouteView = post
    ? { type: 'magazine', slug: getPostSlug(post) }
    : { type: 'home' };
  applyPageSEO(route, post, siteConfig);
}
