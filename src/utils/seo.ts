import { PostItem, SiteConfig } from '../types';
import { stripFormattingTags } from './postContent';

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
 * Generates the absolute direct URL for a specific post
 */
export function getPostUrl(postId: string): string {
  if (typeof window === 'undefined') return `?post=${postId}`;
  const origin = window.location.origin;
  const pathname = window.location.pathname;
  return `${origin}${pathname}?post=${encodeURIComponent(postId)}`;
}

/**
 * Robust post matching supporting direct IDs, numeric IDs, and legacy sitemap URLs
 */
export function findPostByIdOrAlias(posts: PostItem[], idOrAlias: string | null): PostItem | undefined {
  if (!idOrAlias || !posts || posts.length === 0) return undefined;
  const targetStr = String(idOrAlias).toLowerCase().trim();

  return posts.find((p) => {
    const pId = String(p.id).toLowerCase();
    if (pId === targetStr) return true;

    // Check stripped numbers: 'post-2' matches '2'
    const strippedPId = pId.replace(/^(post-|promo-|notice-)/, '');
    const strippedTarget = targetStr.replace(/^(post-|promo-|notice-)/, '');
    if (strippedPId && strippedPId === strippedTarget) return true;

    // Check prefixed variants
    if (`post-${targetStr}` === pId || `promo-${targetStr}` === pId || `notice-${targetStr}` === pId) return true;

    // Legacy sitemap aliases crawled by Google in past indexing
    if (targetStr === 'post-1' || targetStr === '1') return pId === 'notice-1';
    if (targetStr === 'post-4' || targetStr === '4') return pId === 'post-8' || pId === 'notice-2';
    if (targetStr === '0') return pId === 'promo-3';
    if (targetStr === 'post-1791016734781-bbt9') return pId === 'promo-2';
    if (targetStr === 'post-1791016351516-bgbw') return pId === 'promo-1';

    return false;
  });
}

/**
 * Updates full SEO attributes for a single community post or site home
 */
export function applySEO(post: PostItem | null, siteConfig: SiteConfig) {
  if (typeof window === 'undefined') return;

  try {
    const origin = window.location.origin;
    const pathname = window.location.pathname;
    const currentBaseUrl = `${origin}${pathname}`;

    const brandName = siteConfig?.siteName || '오아시스 에이전시';
    const defaultTitle = siteConfig?.seoTitle || `${brandName} | 필리핀 마닐라 카지노 공식 VIP 에이전시`;
    const defaultDesc = siteConfig?.seoDescription || siteConfig?.subTitle || `${brandName} - 필리핀 마닐라&클락 리조트 공식 VIP 에이전트. 오카다, 솔레어, COD, 뉴포트 5성급 호텔 프리룸, 전용차량 픽업, 1:1 케어`;
    const defaultKeywords = siteConfig?.seoKeywords || '오아시스 에이전시, 마닐라 오아시스에이전시, 필리핀 카지노, 마닐라 카지노, 클락 카지노, 오카다 마닐라, 솔레어 리조트, COD 카지노, 한 카지노, VIP 에이전트, 오아시스';
    const defaultImage = `${origin}/logo.jpg`;

    if (post) {
      // 1. Single Post SEO
      const postTitle = `${post.title || '게시글'} | ${brandName}`;
      const cleanContent = post.content ? stripFormattingTags(post.content).slice(0, 160).replace(/\n/g, ' ') : '';
      const postDesc = post.summary ? stripFormattingTags(post.summary) : (cleanContent || defaultDesc);
      const postKeywords = [...(post.tags || []), post.category || '매거진', brandName].join(', ');
      const postUrl = getPostUrl(post.id);
      const rawCandidate =
        (post.thumbnail && !post.thumbnail.startsWith('data:') ? post.thumbnail : '') ||
        (Array.isArray(post.images) ? post.images.find((img) => typeof img === 'string' && !img.startsWith('data:')) : '') ||
        '';
      let postImage = rawCandidate || defaultImage;
      if (postImage.startsWith('/')) {
        postImage = `${origin}${postImage}`;
      }

      // Document Title
      document.title = postTitle;

      // Standard Meta Tags
      setMetaTag('description', postDesc);
      setMetaTag('keywords', postKeywords);
      setMetaTag('author', post.author || brandName);

      // Canonical
      setCanonicalUrl(postUrl);

      // OpenGraph
      setMetaTag('og:title', postTitle, true);
      setMetaTag('og:description', postDesc, true);
      setMetaTag('og:url', postUrl, true);
      setMetaTag('og:type', 'article', true);
      setMetaTag('og:image', postImage, true);
      setMetaTag('og:site_name', brandName, true);
      setMetaTag('application-name', brandName);
      setMetaTag('apple-mobile-web-app-title', brandName);
      setMetaTag('article:published_time', post.date ? `${post.date}T00:00:00+09:00` : new Date().toISOString(), true);
      setMetaTag('article:author', post.author || brandName, true);
      setMetaTag('article:section', post.category || '매거진', true);

      // Twitter Card
      setMetaTag('twitter:card', 'summary_large_image');
      setMetaTag('twitter:title', postTitle);
      setMetaTag('twitter:description', postDesc);
      setMetaTag('twitter:image', postImage);

    // Schema.org BlogPosting / Article JSON-LD for Google Crawler & AI Engines
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${origin}/#organization`,
          'name': brandName,
          'url': `${origin}/`,
          'logo': {
            '@type': 'ImageObject',
            '@id': `${origin}/#logo`,
            'url': `${origin}/logo.jpg`,
            'caption': `${brandName} 공식 로고`,
          },
          'sameAs': [
            siteConfig.telegramUrl || 'https://t.me/oasis46',
            siteConfig.kakaoUrl || 'https://open.kakao.com/o/pNldnRKi',
          ],
        },
        {
          '@type': 'WebSite',
          '@id': `${origin}/#website`,
          'name': brandName,
          'url': `${origin}/`,
          'publisher': {
            '@id': `${origin}/#organization`,
          },
        },
        {
          '@type': 'BlogPosting',
          '@id': `${postUrl}#article`,
          'headline': post.title,
          'articleSection': post.category || '매거진',
          'description': postDesc,
          'image': [postImage],
          'datePublished': post.date ? `${post.date}T00:00:00+09:00` : new Date().toISOString(),
          'dateModified': post.date ? `${post.date}T00:00:00+09:00` : new Date().toISOString(),
          'isPartOf': {
            '@id': `${origin}/#website`,
          },
          'author': {
            '@type': 'Organization',
            '@id': `${origin}/#organization`,
            'name': post.author || brandName,
          },
          'publisher': {
            '@id': `${origin}/#organization`,
          },
          'mainEntityOfPage': {
            '@type': 'WebPage',
            '@id': postUrl,
          },
        },
      ],
    };
    setStructuredData(jsonLd);

  } else {
    // 2. Default Home Page SEO
    const canonicalHomeUrl = `${origin}/`;
    document.title = defaultTitle;

    setMetaTag('description', defaultDesc);
    setMetaTag('keywords', defaultKeywords);
    setMetaTag('author', siteConfig.representative || brandName);

    setCanonicalUrl(canonicalHomeUrl);

    setMetaTag('og:title', defaultTitle, true);
    setMetaTag('og:description', defaultDesc, true);
    setMetaTag('og:url', canonicalHomeUrl, true);
    setMetaTag('og:type', 'website', true);
    setMetaTag('og:image', defaultImage, true);
    setMetaTag('og:site_name', brandName, true);
    setMetaTag('application-name', brandName);
    setMetaTag('apple-mobile-web-app-title', brandName);

    setMetaTag('twitter:card', 'summary_large_image');
    setMetaTag('twitter:title', defaultTitle);
    setMetaTag('twitter:description', defaultDesc);
    setMetaTag('twitter:image', defaultImage);

    // Organization & WebSite JSON-LD Schema
    const homeJsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${canonicalHomeUrl}#website`,
          'name': brandName,
          'alternateName': [
            '오아시스',
            '오아시스에이전시',
            '마닐라 오아시스에이전시',
            '마닐라 오아시스 에이전시',
            '마닐라 에이전시 오아시스',
            'OASIS',
            'OASIS VIP AGENCY',
            'oasis46',
          ],
          'url': canonicalHomeUrl,
          'description': defaultDesc,
          'inLanguage': 'ko-KR',
          'publisher': {
            '@id': `${canonicalHomeUrl}#organization`,
          },
        },
        {
          '@type': 'Organization',
          '@id': `${canonicalHomeUrl}#organization`,
          'name': brandName,
          'alternateName': [
            '오아시스',
            '오아시스에이전시',
            '마닐라 오아시스에이전시',
            '마닐라 오아시스 에이전시',
            '마닐라 에이전시 오아시스',
            'OASIS',
            'OASIS VIP AGENCY',
            'oasis46',
          ],
          'url': canonicalHomeUrl,
          'logo': {
            '@type': 'ImageObject',
            '@id': `${canonicalHomeUrl}#logo`,
            'url': `${origin}/logo.jpg`,
            'caption': `${brandName} 공식 로고`,
          },
          'image': `${origin}/logo.jpg`,
          'description': siteConfig.seoDescription || defaultDesc,
          'email': siteConfig.email || 'vip@oasis-agent.com',
          ...(siteConfig.phoneNumber && !/123[- ]4567/.test(siteConfig.phoneNumber)
            ? { 'telephone': siteConfig.phoneNumber }
            : {}),
          'address': {
            '@type': 'PostalAddress',
            'addressLocality': 'Parañaque',
            'addressRegion': 'Metro Manila',
            'addressCountry': 'PH',
          },
          'areaServed': ['KR', 'PH'],
          'contactPoint': [
            {
              '@type': 'ContactPoint',
              'contactType': 'customer service',
              'email': siteConfig.email || 'vip@oasis-agent.com',
              'url': siteConfig.kakaoUrl || 'https://open.kakao.com/o/pNldnRKi',
              ...(siteConfig.phoneNumber && !/123[- ]4567/.test(siteConfig.phoneNumber)
                ? { 'telephone': siteConfig.phoneNumber }
                : {}),
              'areaServed': ['KR', 'PH'],
              'availableLanguage': ['Korean', 'English'],
            },
          ],
          'sameAs': [
            siteConfig.telegramUrl || 'https://t.me/oasis46',
            siteConfig.kakaoUrl || 'https://open.kakao.com/o/pNldnRKi',
          ],
          'knowsAbout': [
            'https://en.wikipedia.org/wiki/Okada_Manila',
            'https://en.wikipedia.org/wiki/Solaire_Resort_%26_Casino',
            'https://en.wikipedia.org/wiki/City_of_Dreams_Manila',
            'https://en.wikipedia.org/wiki/PAGCOR',
            'https://en.wikipedia.org/wiki/Entertainment_City',
          ],
        },
      ],
    };
    setStructuredData(homeJsonLd);
  }
  } catch (err) {
    console.warn('Failed to apply SEO meta tags:', err);
  }
}
