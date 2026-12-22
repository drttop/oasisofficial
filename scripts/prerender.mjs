import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { buildSync } from 'esbuild';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, getDoc } from 'firebase/firestore';
import {
  SITE_URL,
  BRAND_NAME,
  EDITORIAL_TEAM_NAME,
  RESORT_SLUGS,
  RESORT_ROUTE_META,
  decodeHtmlEntities,
  escapeXml,
  formatSeoDescription,
  extractFirstContentImage,
  getPostSlug,
  getPostPath,
  getPostCanonicalUrl,
  normalizeEditorialCopy,
  normalizeEditorialAuthor,
  normalizeSiteSeoDescription,
  buildSemanticImageAlt,
  getGuideFaqsForPost,
  inferRelatedResorts,
} from '../src/utils/seoCore.js';

const rootDir = process.cwd();
const distDir = resolve(rootDir, 'dist');
const configPath = resolve(rootDir, 'firebase-applet-config.json');

async function loadTsModule(relativePath) {
  const result = buildSync({
    entryPoints: [resolve(rootDir, relativePath)],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    target: 'node20',
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

const escapeHtml = (str = '') =>
  decodeHtmlEntities(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const cleanSnippet = (text = '') =>
  normalizeEditorialCopy(
    decodeHtmlEntities(String(text))
      .replace(/\[[^\]]+\]/g, ' ')
      .replace(/\*\*/g, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );

const isUsableImageUrl = (url) =>
  typeof url === 'string' &&
  url.trim().length > 0 &&
  !url.trim().startsWith('data:') &&
  !/pstatic\.net/i.test(url);

function resolveAbsUrl(url) {
  if (!url || typeof url !== 'string' || url.startsWith('data:')) {
    return `${SITE_URL}/logo.jpg`;
  }
  if (url.startsWith('/')) return `${SITE_URL}${url}`;
  if (/^https?:\/\//i.test(url)) return url;
  return `${SITE_URL}/logo.jpg`;
}

function resolvePostImage(post) {
  if (isUsableImageUrl(post.thumbnail)) {
    return resolveAbsUrl(post.thumbnail);
  }
  const validImg = Array.isArray(post.images) ? post.images.find(isUsableImageUrl) : '';
  if (validImg) {
    return resolveAbsUrl(validImg);
  }
  const safeId = String(post.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
  for (const candidateName of [`post_${safeId}_thumb.webp`, `${safeId}_thumb.webp`, `post_${safeId}_img_0.webp`]) {
    if (existsSync(resolve(rootDir, `public/images/posts/${candidateName}`))) {
      return `${SITE_URL}/images/posts/${candidateName}`;
    }
  }
  const contentImg = extractFirstContentImage(post.content || '');
  if (contentImg) {
    return resolveAbsUrl(contentImg);
  }
  return `${SITE_URL}/logo.jpg`;
}

function cleanPostHtmlForSsr(post) {
  let raw = normalizeEditorialCopy(post.content || post.summary || '');
  const images = Array.isArray(post.images) ? post.images : [];
  const title = post.title || '오아시스 에이전시 VIP 가이드';

  const relatedForAlt = inferRelatedResorts(post);
  const resortHint = relatedForAlt[0]?.name || '';
  // Replace [사진N] placeholders with semantic figures and concrete Korean alt text
  raw = raw.replace(/\[사진\s*(\d+)\]/g, (_m, numStr) => {
    const idx = Math.max(0, Number(numStr) - 1);
    const imgSrc = images[idx];
    if (!imgSrc || typeof imgSrc !== 'string' || imgSrc.startsWith('data:')) return '';
    const altText = escapeHtml(
      buildSemanticImageAlt({
        title,
        category: post.category || '매거진',
        resortHint,
        summary: post.summary || '',
        index: idx,
      })
    );
    return `<figure style="margin:20px 0;"><img src="${escapeHtml(imgSrc)}" alt="${altText}" style="max-width:100%;height:auto;border-radius:10px;" loading="lazy" /></figure>`;
  });

  // Downgrade any embedded <h1> inside post content to <h2> so page retains exactly 1 <h1>
  raw = raw
    .replace(/<h1([^>]*)>/gi, '<h2$1>')
    .replace(/<\/h1>/gi, '</h2>')
    .replace(/\sstyle="[^"]*"/gi, '')
    .replace(/\sclass="[^"]*"/gi, '')
    .replace(/\sdata-[a-z0-9-]+="[^"]*"/gi, '');

  return raw.trim();
}

function extractFaqFromPost(post) {
  const text = cleanSnippet(`${post.summary || ''}\n${post.content || ''}`);
  const faqs = [];
  const qRegex = /(?:Q\d*[.:]\s*)([^?？\n]{6,120}[?？])\s*(?:A\d*[.:]\s*)?([^Q\n]{15,350})/gi;
  let match;
  while ((match = qRegex.exec(text)) !== null && faqs.length < 4) {
    const q = match[1].trim();
    const a = match[2].trim();
    if (q && a) faqs.push({ question: q, answer: a });
  }
  return faqs;
}

function buildOrgGraphNode(siteConfigData, SITE_CONFIG) {
  const brand = siteConfigData?.siteName || SITE_CONFIG.brandName;
  const email =
    (!SITE_CONFIG.isPlaceholderValue(siteConfigData?.email) && siteConfigData?.email) ||
    SITE_CONFIG.contact.email;
  const phone =
    (!SITE_CONFIG.isPlaceholderValue(siteConfigData?.phoneNumber) && siteConfigData?.phoneNumber) ||
    (!SITE_CONFIG.isPlaceholderValue(SITE_CONFIG.contact.phoneNumber) && SITE_CONFIG.contact.phoneNumber) ||
    '';

  const node = {
    '@type': ['Organization', 'TravelAgency'],
    '@id': `${SITE_URL}/#organization`,
    name: brand,
    alternateName: ['오아시스', '오아시스에이전시', 'OASIS VIP AGENCY', 'oasis46'],
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      '@id': `${SITE_URL}/#logo`,
      url: `${SITE_URL}/logo.jpg`,
      caption: `${brand} 공식 로고`,
    },
    image: `${SITE_URL}/logo.jpg`,
    description: normalizeSiteSeoDescription(siteConfigData?.seoDescription || ''),
    email,
    areaServed: [
      { '@type': 'Country', name: 'South Korea' },
      { '@type': 'Country', name: 'Philippines' },
      { '@type': 'City', name: 'Manila' },
      { '@type': 'City', name: 'Clark' },
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        email,
        url: SITE_CONFIG.contact.kakaoUrl,
        availableLanguage: ['Korean', 'English'],
        ...(phone ? { telephone: phone } : {}),
      },
    ],
    sameAs: [SITE_CONFIG.contact.telegramUrl, SITE_CONFIG.contact.kakaoUrl].filter(Boolean),
  };

  if (phone) {
    node.telephone = phone;
  }

  return node;
}

function buildSsrShell({ headerLabel, mainHtml, SITE_CONFIG, siteConfigData }) {
  const brand = siteConfigData?.siteName || SITE_CONFIG.brandName;
  const email =
    (!SITE_CONFIG.isPlaceholderValue(siteConfigData?.email) && siteConfigData?.email) ||
    SITE_CONFIG.contact.email;
  const phone =
    (!SITE_CONFIG.isPlaceholderValue(siteConfigData?.phoneNumber) && siteConfigData?.phoneNumber) ||
    (!SITE_CONFIG.isPlaceholderValue(SITE_CONFIG.contact.phoneNumber) && SITE_CONFIG.contact.phoneNumber) ||
    '';
  const address =
    (!SITE_CONFIG.isPlaceholderValue(siteConfigData?.companyAddress) && siteConfigData?.companyAddress) ||
    (!SITE_CONFIG.isPlaceholderValue(SITE_CONFIG.companyAddress) && SITE_CONFIG.companyAddress) ||
    '';

  return `<!-- SSR_ROOT_START -->
      <div style="min-height:100vh;background-color:#ffffff;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Pretendard','Noto Sans KR',sans-serif;">
        <header style="height:64px;background-color:#020617;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:space-between;padding:0 20px;">
          <a href="${SITE_URL}/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#ffffff;font-weight:800;">
            <img src="/images/oasis_header_logo.webp" alt="${escapeHtml(brand)} 공식 로고" width="160" height="34" style="height:32px;width:auto;object-fit:contain;" />
          </a>
          <nav aria-label="주 메뉴" style="display:flex;align-items:center;gap:14px;font-size:13px;font-weight:700;">
            <a href="${SITE_URL}/about/" style="color:#e2e8f0;text-decoration:none;">에이전시 소개</a>
            <a href="${SITE_URL}/resorts/okada-manila/" style="color:#e2e8f0;text-decoration:none;">제휴 리조트</a>
            <a href="${SITE_URL}/promotions/" style="color:#e2e8f0;text-decoration:none;">프로모션</a>
            <a href="${SITE_URL}/community/" style="color:#e2e8f0;text-decoration:none;">커뮤니티</a>
            <a href="${SITE_URL}/concierge/" style="color:#E5B54F;text-decoration:none;">${escapeHtml(headerLabel || 'VIP 컨시어지')}</a>
          </nav>
        </header>
        <main style="max-width:920px;margin:0 auto;padding:36px 20px 64px;line-height:1.75;color:#1e293b;">
${mainHtml}
        </main>
        <footer style="background:#020617;color:#cbd5e1;padding:36px 20px;border-top:1px solid #1e293b;font-size:13px;">
          <div style="max-width:920px;margin:0 auto;line-height:1.8;">
            <p style="margin:0 0 8px;color:#ffffff;font-weight:700;">${escapeHtml(brand)} (${escapeHtml(SITE_CONFIG.englishBrandName)}) · ${escapeHtml(SITE_CONFIG.editorialTeamName)}</p>
            <p style="margin:0 0 8px;">자격 및 협력: ${escapeHtml(SITE_CONFIG.licenseNumber)} | 운영 지역: ${escapeHtml(SITE_CONFIG.operatingRegion)} | 운영 시간: ${escapeHtml(SITE_CONFIG.contact.operatingHours)}</p>
            <p style="margin:0 0 12px;">공식 이메일주소: ${escapeHtml(email)} · 카카오톡 ${escapeHtml(SITE_CONFIG.contact.kakaoId)} · 텔레그램 ${escapeHtml(SITE_CONFIG.contact.telegramId)}${phone ? ` · 전화 ${escapeHtml(phone)}` : ''}${address ? ` · 주소 ${escapeHtml(address)}` : ''}</p>
            <nav aria-label="푸터 링크" style="display:flex;flex-wrap:wrap;gap:14px;">
              <a href="${SITE_URL}/resorts/okada-manila/" style="color:#94a3b8;">오카다 마닐라</a>
              <a href="${SITE_URL}/resorts/solaire/" style="color:#94a3b8;">솔레어 리조트</a>
              <a href="${SITE_URL}/resorts/city-of-dreams/" style="color:#94a3b8;">시티오브드림즈 마닐라</a>
              <a href="${SITE_URL}/resorts/newport-world/" style="color:#94a3b8;">뉴포트월드 리조트</a>
              <a href="${SITE_URL}/resorts/westside-city/" style="color:#94a3b8;">웨스트사이드시티 리조트</a>
              <a href="${SITE_URL}/privacy/" style="color:#e2e8f0;font-weight:700;">개인정보처리방침</a>
              <a href="${SITE_URL}/terms/" style="color:#e2e8f0;font-weight:700;">이용약관</a>
            </nav>
          </div>
        </footer>
      </div>
      <!-- SSR_ROOT_END -->`;
}

function renderTemplatePage(templateHtml, opts) {
  let html = templateHtml;
  const safeTitle = escapeHtml(opts.title);
  const safeDesc = escapeHtml(opts.description);
  const safeCanonical = escapeHtml(opts.canonicalUrl);
  const finalImage = opts.image || `${SITE_URL}/logo.jpg`;
  const safeImage = escapeHtml(finalImage);
  const safeOgType = escapeHtml(opts.ogType || 'website');

  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*"\s*\/?>/i, () => `<meta name="description" content="${safeDesc}" />`);
  html = html.replace(
    /<link rel="canonical" id="canonical-url" href="[^"]*"\s*\/?>/i,
    () => `<link rel="canonical" id="canonical-url" href="${safeCanonical}" />`
  );
  html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/i, () => `<meta property="og:title" content="${safeTitle}" />`);
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(/<meta property="og:type" content="[^"]*"\s*\/?>/i, () => `<meta property="og:type" content="${safeOgType}" />`);
  html = html.replace(/<meta property="og:url" content="[^"]*"\s*\/?>/i, () => `<meta property="og:url" content="${safeCanonical}" />`);
  html = html.replace(/<meta property="og:image" content="[^"]*"\s*\/?>/i, () => `<meta property="og:image" content="${safeImage}" />`);
  html = html.replace(/<meta property="og:image:alt" content="[^"]*"\s*\/?>/i, () => `<meta property="og:image:alt" content="${safeTitle}" />`);
  if (finalImage !== `${SITE_URL}/logo.jpg`) {
    html = html.replace(/\s*<meta property="og:image:width" content="[^"]*"\s*\/?>/gi, '');
    html = html.replace(/\s*<meta property="og:image:height" content="[^"]*"\s*\/?>/gi, '');
  }
  html = html.replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:title" content="${safeTitle}" />`);
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:description" content="${safeDesc}" />`
  );
  html = html.replace(/<meta name="twitter:image" content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:image" content="${safeImage}" />`);

  if (opts.robotsContent) {
    const safeRobots = escapeHtml(opts.robotsContent);
    html = html.replace(/<meta name="robots" content="[^"]*"\s*\/?>/i, () => `<meta name="robots" content="${safeRobots}" />`);
    html = html.replace(/<meta name="googlebot" content="[^"]*"\s*\/?>/i, () => `<meta name="googlebot" content="${safeRobots}" />`);
    html = html.replace(/<meta name="yeti" content="[^"]*"\s*\/?>/i, () => `<meta name="yeti" content="${safeRobots}" />`);
    html = html.replace(/<meta name="naverbot" content="[^"]*"\s*\/?>/i, () => `<meta name="naverbot" content="${safeRobots}" />`);
  }

  if (opts.jsonLd) {
    const safeJson = JSON.stringify(opts.jsonLd, null, 2).replace(/<\/script/gi, '<\\/script');
    html = html.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
      () => `<script type="application/ld+json">\n${safeJson}\n    </script>`
    );
  }

  if (opts.ssrBlock) {
    html = html.replace(/<!-- SSR_ROOT_START -->[\s\S]*?<!-- SSR_ROOT_END -->/, () => opts.ssrBlock);
  }

  return html;
}

function writeRouteHtml(routePath, html) {
  const cleanRel = routePath.replace(/^\/+|\/+$/g, '');
  const targetFile = cleanRel ? resolve(distDir, cleanRel, 'index.html') : resolve(distDir, 'index.html');
  mkdirSync(dirname(targetFile), { recursive: true });
  writeFileSync(targetFile, html, 'utf8');
}

async function runPrerender() {
  console.log('🚀 Starting Static HTML Prerendering (SSG) for Google & Naver...');

  const baseDistIndex = resolve(distDir, 'index.html');
  if (!existsSync(baseDistIndex)) {
    throw new Error('dist/index.html does not exist. Run vite build first.');
  }
  const templateHtml = readFileSync(baseDistIndex, 'utf8');

  // Load TS modules via esbuild for single source of truth
  const [{ SITE_CONFIG }, { RESORTS_DATA, RESORT_LIST }, initialData] = await Promise.all([
    loadTsModule('src/config/siteConfig.ts'),
    loadTsModule('src/data/resortsData.ts'),
    loadTsModule('src/data/initialData.ts'),
  ]);

  let siteConfigData = { ...initialData.initialSiteConfig };
  let posts = [];
  let faqs = [...initialData.initialFAQs];

  if (existsSync(configPath)) {
    try {
      const config = JSON.parse(readFileSync(configPath, 'utf8'));
      const app = initializeApp(config, 'prerender-app');
      const db = config.firestoreDatabaseId ? getFirestore(app, config.firestoreDatabaseId) : getFirestore(app);

      const [cfgSnap, postsSnap, faqsSnap] = await Promise.all([
        getDoc(doc(db, 'site_config', 'main')),
        getDocs(collection(db, 'posts')),
        getDocs(collection(db, 'faqs')),
      ]);

      if (cfgSnap.exists()) {
        siteConfigData = { ...siteConfigData, ...cfgSnap.data() };
      }
      if (!postsSnap.empty) {
        posts = postsSnap.docs.map((d) => ({ ...d.data(), id: d.id }));
      }
      if (!faqsSnap.empty) {
        faqs = faqsSnap.docs.map((d) => ({ ...d.data(), id: d.id }));
      }
    } catch (err) {
      console.warn('⚠️ Firestore unavailable during prerender, using local initialData fallback:', err.message);
    }
  }

  if (posts.length === 0) {
    posts = [...initialData.initialPosts];
  }

  const seenIds = new Set();
  const cleanPosts = [];
  for (const p of posts) {
    if (p.isDeleted) continue;
    if (!p.id || seenIds.has(p.id)) continue;
    seenIds.add(p.id);
    cleanPosts.push({
      ...p,
      title: normalizeEditorialCopy(p.title || ''),
      summary: normalizeEditorialCopy(p.summary || ''),
      content: normalizeEditorialCopy(p.content || ''),
      slug: getPostSlug(p),
      author: normalizeEditorialAuthor(p.author),
      isExpired: Boolean(p.isExpired),
    });
  }

  cleanPosts.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    const dateComp = (b.date || '').localeCompare(a.date || '');
    if (dateComp !== 0) return dateComp;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  const activePosts = cleanPosts.filter((p) => p.category !== '공지사항' && !String(p.id).startsWith('notice-'));
  const indexablePosts = activePosts.filter((p) => !p.isExpired);
  const promoPosts = indexablePosts.filter((p) => p.category === '프로모션');
  const orgNode = buildOrgGraphNode(siteConfigData, SITE_CONFIG);
  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: siteConfigData.siteName || SITE_CONFIG.brandName,
    url: `${SITE_URL}/`,
    inLanguage: 'ko-KR',
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  let generatedCount = 0;

  // 1. Update Home (dist/index.html) canonical & JSON-LD with live Organization+TravelAgency data
  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [websiteNode, orgNode],
  };
  const homeHtml = renderTemplatePage(templateHtml, {
    title: siteConfigData.seoTitle || `${SITE_CONFIG.brandName} | 필리핀 마닐라 카지노 공식 VIP 에이전시`,
    description: normalizeSiteSeoDescription(siteConfigData?.seoDescription || ''),
    canonicalUrl: `${SITE_URL}/`,
    image: `${SITE_URL}/logo.jpg`,
    ogType: 'website',
    jsonLd: homeJsonLd,
  });
  writeRouteHtml('/', homeHtml);
  generatedCount++;

  // 2. Prerender all Partner Resort pages (/resorts/{slug}/)
  for (const slug of RESORT_SLUGS) {
    const resort = RESORTS_DATA[slug];
    const url = `${SITE_URL}/resorts/${slug}/`;
    const imgUrl = resolveAbsUrl(resort.heroImage);
    const matchingArticles = indexablePosts
      .filter((p) => {
        const txt = `${p.title || ''} ${p.summary || ''} ${(p.tags || []).join(' ')}`.toLowerCase();
        return resort.relatedPostKeywords.some((kw) => txt.includes(kw.toLowerCase()));
      })
      .slice(0, 6);

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        websiteNode,
        orgNode,
        {
          '@type': 'LodgingBusiness',
          '@id': `${url}#resort`,
          name: `${resort.name} (${resort.englishName})`,
          description: resort.seoDescription,
          url,
          image: imgUrl,
          address: {
            '@type': 'PostalAddress',
            streetAddress: resort.mapAddress,
            addressCountry: 'PH',
          },
          parentOrganization: { '@id': `${SITE_URL}/#organization` },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: '홈', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: '제휴 리조트', item: `${SITE_URL}/#casino` },
            { '@type': 'ListItem', position: 3, name: resort.name, item: url },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: resort.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
      ],
    };

    const otherResortsLinks = RESORT_LIST.filter((r) => r.slug !== slug)
      .map((r) => `<li><a href="${SITE_URL}/resorts/${r.slug}/" style="color:#30308A;font-weight:700;">${escapeHtml(r.name)} VIP 가이드</a></li>`)
      .join('\n');

    const relatedPostLinks = matchingArticles
      .map(
        (p) =>
          `<li><a href="${escapeHtml(getPostCanonicalUrl(p))}" style="color:#30308A;font-weight:600;">${escapeHtml(p.title)}</a> — ${escapeHtml(
            cleanSnippet(p.summary).slice(0, 120)
          )}</li>`
      )
      .join('\n');

    const mainHtml = `
          <nav aria-label="경로" style="font-size:13px;color:#64748b;margin-bottom:16px;">
            <a href="${SITE_URL}/" style="color:#30308A;">홈</a> &gt; <span>제휴 리조트</span> &gt; <strong>${escapeHtml(resort.name)}</strong>
          </nav>
          <p style="font-size:13px;font-weight:700;color:#30308A;margin:0 0 8px;">${escapeHtml(resort.regionLabel)} · ${escapeHtml(resort.hotelRating)}</p>
          <h1 style="font-size:30px;font-weight:800;line-height:1.3;margin:0 0 14px;color:#0f172a;">${escapeHtml(resort.name)} (${escapeHtml(resort.englishName)}) VIP 가이드</h1>
          <p style="font-size:16px;color:#334155;margin:0 0 24px;">${escapeHtml(resort.headline)}</p>
          <figure style="margin:0 0 28px;">
            <img src="${escapeHtml(resort.heroImage)}" alt="${escapeHtml(resort.heroImageAlt)}" style="width:100%;max-height:440px;object-fit:cover;border-radius:12px;" />
          </figure>
          <section style="margin-bottom:28px;">
            <h2 style="font-size:22px;font-weight:800;margin:0 0 12px;color:#0f172a;">리조트 개요 및 핵심 스펙</h2>
            ${resort.overviewParagraphs.map((p) => `<p style="margin:0 0 12px;">${escapeHtml(p)}</p>`).join('\n            ')}
            <ul style="padding-left:20px;margin:14px 0 0;">
              <li>공항 접근성: ${escapeHtml(resort.airportDistance)}</li>
              <li>객실 규모: ${escapeHtml(resort.roomScale)}</li>
              <li>테이블 게임: ${escapeHtml(resort.tableGames)}</li>
              <li>VIP 전용 살롱: ${escapeHtml(resort.vipRooms)}</li>
            </ul>
          </section>
          <section style="margin-bottom:28px;">
            <h2 style="font-size:22px;font-weight:800;margin:0 0 12px;color:#0f172a;">오아시스 공식 VIP 전용 혜택</h2>
            <ul style="padding-left:20px;margin:0;">
              ${resort.oasisBenefits.map((b) => `<li>${escapeHtml(b)}</li>`).join('\n              ')}
            </ul>
          </section>
          <section style="margin-bottom:28px;">
            <h2 style="font-size:22px;font-weight:800;margin:0 0 12px;color:#0f172a;">주요 시설 및 다이닝 안내</h2>
            <ul style="padding-left:20px;margin:0;">
              ${resort.diningAndAmenities.map((d) => `<li>${escapeHtml(d)}</li>`).join('\n              ')}
            </ul>
          </section>
          <section style="margin-bottom:28px;">
            <h2 style="font-size:22px;font-weight:800;margin:0 0 12px;color:#0f172a;">${escapeHtml(resort.name)} 자주 묻는 질문 (FAQ)</h2>
            ${resort.faqs
              .map(
                (f) =>
                  `<div style="margin-bottom:16px;padding:16px;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0;"><h3 style="font-size:16px;font-weight:700;margin:0 0 6px;color:#0f172a;">Q. ${escapeHtml(
                    f.question
                  )}</h3><p style="margin:0;color:#334155;">A. ${escapeHtml(f.answer)}</p></div>`
              )
              .join('\n            ')}
          </section>
          ${
            relatedPostLinks
              ? `<section style="margin-bottom:28px;"><h2 style="font-size:20px;font-weight:700;margin:0 0 12px;">${escapeHtml(
                  resort.name
                )} 관련 매거진 가이드</h2><ul style="padding-left:20px;margin:0;">${relatedPostLinks}</ul></section>`
              : ''
          }
          <section>
            <h2 style="font-size:18px;font-weight:700;margin:0 0 10px;">다른 필리핀 공식 제휴 리조트 안내</h2>
            <ul style="padding-left:20px;margin:0;">${otherResortsLinks}</ul>
          </section>`;

    const pageHtml = renderTemplatePage(templateHtml, {
      title: resort.seoTitle,
      description: resort.seoDescription,
      canonicalUrl: url,
      image: imgUrl,
      ogType: 'website',
      jsonLd,
      ssrBlock: buildSsrShell({ headerLabel: resort.name, mainHtml, SITE_CONFIG, siteConfigData }),
    });
    writeRouteHtml(`/resorts/${slug}/`, pageHtml);
    generatedCount++;
  }

  // 3. Prerender /promotions/
  {
    const url = `${SITE_URL}/promotions/`;
    const title = '오아시스 VIP 특별 프로모션 & 프리룸 혜택 | 오아시스 에이전시';
    const description =
      '오카다·솔레어·COD·뉴포트월드·한 카지노 5성급 호텔 프리룸 3박, 왕복 항공권 페이백, 롤링 1.5% 다이렉트 정산 등 오아시스 VIP 단독 프로모션을 확인하세요.';
    const mainHtml = `
          <nav aria-label="경로" style="font-size:13px;color:#64748b;margin-bottom:16px;"><a href="${SITE_URL}/" style="color:#30308A;">홈</a> &gt; <strong>VIP 프로모션</strong></nav>
          <h1 style="font-size:30px;font-weight:800;margin:0 0 14px;">오아시스 VIP 특별 프로모션</h1>
          <p style="margin:0 0 24px;">신규 방문 및 기존 이용 회원을 위한 5성급 스위트 프리룸 바우처, 왕복 무료 항공권 지원, 실시간 롤링 정산 프로모션을 안내합니다.</p>
          <section style="margin-bottom:28px;">
            <h2 style="font-size:22px;font-weight:700;margin:0 0 14px;">진행 중인 프로모션 안내 (${promoPosts.length}건)</h2>
            ${promoPosts
              .map(
                (p) =>
                  `<article style="margin-bottom:18px;padding-bottom:16px;border-bottom:1px solid #e2e8f0;"><h3 style="font-size:17px;font-weight:700;margin:0 0 6px;"><a href="${escapeHtml(
                    getPostCanonicalUrl(p)
                  )}" style="color:#30308A;">${escapeHtml(p.title)}</a></h3><p style="margin:0;font-size:14px;color:#475569;">${escapeHtml(
                    cleanSnippet(p.summary).slice(0, 180)
                  )}</p></article>`
              )
              .join('\n            ')}
          </section>
          <section>
            <h2 style="font-size:20px;font-weight:700;margin:0 0 10px;">프로모션 적용 주요 제휴 리조트</h2>
            <ul style="padding-left:20px;margin:0;">
              ${RESORT_LIST.map((r) => `<li><a href="${SITE_URL}/resorts/${r.slug}/" style="color:#30308A;">${escapeHtml(r.name)} VIP 혜택 자세히 보기</a></li>`).join('\n              ')}
            </ul>
          </section>`;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        websiteNode,
        orgNode,
        { '@type': 'CollectionPage', '@id': `${url}#page`, name: title, description, url, isPartOf: { '@id': `${SITE_URL}/#website` } },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: '홈', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'VIP 프로모션', item: url },
          ],
        },
      ],
    };
    writeRouteHtml(
      '/promotions/',
      renderTemplatePage(templateHtml, {
        title,
        description,
        canonicalUrl: url,
        image: `${SITE_URL}/logo.jpg`,
        jsonLd,
        ssrBlock: buildSsrShell({ headerLabel: 'VIP 프로모션', mainHtml, SITE_CONFIG, siteConfigData }),
      })
    );
    generatedCount++;
  }

  // 4. Prerender /concierge/
  {
    const url = `${SITE_URL}/concierge/`;
    const title = '오아시스 VIP 서비스 이용절차 & 자주 묻는 질문 | 오아시스 에이전시';
    const description =
      '사전 1:1 상담부터 5성급 호텔 프리룸 예약, 공항 VIP 패스트트랙 의전 픽업, 24시간 한국인 매니저 케어 및 투명 정산까지 오아시스 VIP 이용절차를 확인하세요.';
    const steps = initialData.initialServiceSteps || [];
    const mainHtml = `
          <nav aria-label="경로" style="font-size:13px;color:#64748b;margin-bottom:16px;"><a href="${SITE_URL}/" style="color:#30308A;">홈</a> &gt; <strong>VIP 컨시어지 &amp; 이용절차</strong></nav>
          <h1 style="font-size:30px;font-weight:800;margin:0 0 14px;">오아시스 VIP 서비스 이용절차 &amp; 컨시어지</h1>
          <p style="margin:0 0 24px;">첫 상담부터 출국 샌딩까지 13년 현지 직영 노하우로 설계한 오아시스 원스톱 VIP 의전 프로세스를 안내합니다.</p>
          <section style="margin-bottom:28px;">
            <h2 style="font-size:22px;font-weight:700;margin:0 0 14px;">5단계 VIP 이용절차</h2>
            ${steps
              .map(
                (s) =>
                  `<div style="margin-bottom:16px;padding:16px;border:1px solid #e2e8f0;border-radius:10px;"><h3 style="font-size:17px;font-weight:700;margin:0 0 6px;">Step ${escapeHtml(
                    s.stepNumber
                  )}. ${escapeHtml(s.title)}</h3><p style="margin:0 0 8px;">${escapeHtml(
                    normalizeEditorialCopy(s.description)
                  )}</p><ul style="padding-left:20px;margin:0;">${(s.details || [])
                    .map((d) => `<li>${escapeHtml(normalizeEditorialCopy(d))}</li>`)
                    .join('')}</ul></div>`
              )
              .join('\n            ')}
          </section>
          <section>
            <h2 style="font-size:22px;font-weight:700;margin:0 0 14px;">자주 묻는 질문 (FAQ)</h2>
            ${faqs
              .map(
                (f) =>
                  `<div style="margin-bottom:14px;padding:16px;background:#f8fafc;border-radius:10px;"><h3 style="font-size:16px;font-weight:700;margin:0 0 6px;">Q. ${escapeHtml(
                    normalizeEditorialCopy(f.question)
                  )}</h3><p style="margin:0;">A. ${escapeHtml(normalizeEditorialCopy(f.answer))}</p></div>`
              )
              .join('\n            ')}
          </section>`;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        websiteNode,
        orgNode,
        {
          '@type': 'Service',
          name: '오아시스 VIP 컨시어지 서비스',
          description,
          provider: { '@id': `${SITE_URL}/#organization` },
          areaServed: ['Manila', 'Clark'],
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: '홈', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'VIP 컨시어지', item: url },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: normalizeEditorialCopy(f.question),
            acceptedAnswer: { '@type': 'Answer', text: normalizeEditorialCopy(f.answer) },
          })),
        },
      ],
    };
    writeRouteHtml(
      '/concierge/',
      renderTemplatePage(templateHtml, {
        title,
        description,
        canonicalUrl: url,
        image: `${SITE_URL}/logo.jpg`,
        jsonLd,
        ssrBlock: buildSsrShell({ headerLabel: 'VIP 컨시어지', mainHtml, SITE_CONFIG, siteConfigData }),
      })
    );
    generatedCount++;
  }

  // 5. Prerender /about/
  {
    const url = `${SITE_URL}/about/`;
    const title = `오아시스 공식 VIP 에이전시 소개 · ${SITE_CONFIG.operatingYears || '13년 현지 직영'} | 오아시스 에이전시`;
    const description =
      `${SITE_CONFIG.licenseNumber} 기준 ${SITE_CONFIG.operatingYears || '13년 현지 직영'}·${SITE_CONFIG.yearsSummary || '13년 무사고'} 오아시스 에이전시 소개 및 안전 운영 원칙을 확인하세요.`;
    const mainHtml = `
          <nav aria-label="경로" style="font-size:13px;color:#64748b;margin-bottom:16px;"><a href="${SITE_URL}/" style="color:#30308A;">홈</a> &gt; <strong>에이전시 소개</strong></nav>
          <h1 style="font-size:30px;font-weight:800;margin:0 0 14px;">필리핀 공인 ${escapeHtml(SITE_CONFIG.operatingYears || '13년 현지 직영')} 공식 에이전트, 오아시스 에이전시</h1>
          <p style="margin:0 0 16px;">${escapeHtml(siteConfigData.aboutStoryParagraph1 || '')}</p>
          <p style="margin:0 0 24px;">${escapeHtml(siteConfigData.aboutStoryParagraph2 || '')}</p>
          <section style="margin-bottom:24px;">
            <h2 style="font-size:20px;font-weight:700;margin:0 0 10px;">공식 제휴 리조트 라인업</h2>
            <ul style="padding-left:20px;margin:0;">
              ${RESORT_LIST.map((r) => `<li><a href="${SITE_URL}/resorts/${r.slug}/" style="color:#30308A;">${escapeHtml(r.name)} (${escapeHtml(r.englishName)})</a></li>`).join('\n              ')}
            </ul>
          </section>`;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        websiteNode,
        orgNode,
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: '홈', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: '에이전시 소개', item: url },
          ],
        },
      ],
    };
    writeRouteHtml(
      '/about/',
      renderTemplatePage(templateHtml, {
        title,
        description,
        canonicalUrl: url,
        image: `${SITE_URL}/logo.jpg`,
        jsonLd,
        ssrBlock: buildSsrShell({ headerLabel: '에이전시 소개', mainHtml, SITE_CONFIG, siteConfigData }),
      })
    );
    generatedCount++;
  }

  // 6. Prerender /community/
  {
    const url = `${SITE_URL}/community/`;
    const title = '오아시스 VIP 매거진 & 필리핀 여행·카지노 가이드 | 오아시스 에이전시';
    const description =
      '오카다 마닐라, 솔레어, COD, 뉴포트월드, 클락 한 카지노 리조트 심층 비교부터 마닐라 맛집·스파·환율·치안 가이드까지 오아시스 공식 VIP 매거진을 확인하세요.';
    const mainHtml = `
          <nav aria-label="경로" style="font-size:13px;color:#64748b;margin-bottom:16px;"><a href="${SITE_URL}/" style="color:#30308A;">홈</a> &gt; <strong>커뮤니티 매거진</strong></nav>
          <h1 style="font-size:30px;font-weight:800;margin:0 0 14px;">오아시스 VIP 커뮤니티 매거진 (${indexablePosts.length}편)</h1>
          <p style="margin:0 0 24px;">필리핀 마닐라 및 클락 현지에서 직접 검증한 리조트 비교, 프로모션, 미식, 안전 정보를 정리해 드립니다.</p>
          <section>
            <h2 style="font-size:20px;font-weight:700;margin:0 0 16px;">전체 매거진 아카이브</h2>
            ${indexablePosts
              .map(
                (p) =>
                  `<article style="margin-bottom:16px;padding-bottom:14px;border-bottom:1px solid #e2e8f0;"><h3 style="font-size:16px;font-weight:700;margin:0 0 4px;"><a href="${escapeHtml(
                    getPostCanonicalUrl(p)
                  )}" style="color:#30308A;">${escapeHtml(p.title)}</a></h3><p style="margin:0;font-size:14px;color:#475569;">${escapeHtml(
                    cleanSnippet(p.summary).slice(0, 170)
                  )}</p></article>`
              )
              .join('\n            ')}
          </section>`;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        websiteNode,
        orgNode,
        { '@type': 'CollectionPage', '@id': `${url}#page`, name: title, description, url },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: '홈', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: '커뮤니티 매거진', item: url },
          ],
        },
      ],
    };
    writeRouteHtml(
      '/community/',
      renderTemplatePage(templateHtml, {
        title,
        description,
        canonicalUrl: url,
        image: `${SITE_URL}/logo.jpg`,
        jsonLd,
        ssrBlock: buildSsrShell({ headerLabel: '커뮤니티', mainHtml, SITE_CONFIG, siteConfigData }),
      })
    );
    generatedCount++;
  }

  // 7. Prerender /privacy/ & /terms/
  for (const policy of [
    {
      path: '/privacy/',
      name: '개인정보처리방침',
      title: '개인정보처리방침 | 오아시스 에이전시',
      description: '오아시스 에이전시의 VIP 고객 개인정보 수집·이용 목적, 보관 기간, 출국 후 파기 원칙 및 보호책임자 안내입니다.',
      body: `<h1 style="font-size:28px;font-weight:800;margin:0 0 16px;">개인정보처리방침</h1>
        <p>시행일자: ${escapeHtml(SITE_CONFIG.legal.effectiveDate)} · 개인정보 보호책임: ${escapeHtml(SITE_CONFIG.legal.privacyOfficerName)} (${escapeHtml(SITE_CONFIG.legal.privacyOfficerEmail)})</p>
        <h2 style="font-size:20px;font-weight:700;margin:24px 0 8px;">1. 개인정보 수집 및 이용 목적</h2>
        <p>오아시스 에이전시는 VIP 컨시어지 상담, 5성급 제휴 호텔 객실 예약, 공항 패스트트랙 및 전용 차량 배차 안내를 위해 최소한의 연락처 및 일정 정보를 처리합니다.</p>
        <h2 style="font-size:20px;font-weight:700;margin:24px 0 8px;">2. 보유 기간 및 즉시 파기 원칙</h2>
        <p>수집된 일정 및 여권·예약 관련 정보는 고객의 출국 및 정산 완료 후 법령상 보존 의무가 없는 한 지체 없이 안전하게 파기합니다.</p>
        <h2 style="font-size:20px;font-weight:700;margin:24px 0 8px;">3. 문의처</h2>
        <p>개인정보 열람·정정·삭제 요청은 이메일(${escapeHtml(SITE_CONFIG.legal.privacyOfficerEmail)}) 또는 공식 카카오톡(${escapeHtml(SITE_CONFIG.contact.kakaoId)})으로 접수하실 수 있습니다.</p>`,
    },
    {
      path: '/terms/',
      name: '이용약관',
      title: '이용약관 | 오아시스 에이전시',
      description: '오아시스 에이전시 공식 웹사이트 및 필리핀 VIP 컨시어지 예약 안내 서비스 이용약관입니다.',
      body: `<h1 style="font-size:28px;font-weight:800;margin:0 0 16px;">이용약관</h1>
        <p>시행일자: ${escapeHtml(SITE_CONFIG.legal.effectiveDate)} · 운영 주체: ${escapeHtml(SITE_CONFIG.businessName)}</p>
        <h2 style="font-size:20px;font-weight:700;margin:24px 0 8px;">제1조 (목적)</h2>
        <p>본 약관은 오아시스 에이전시가 제공하는 필리핀 마닐라 및 클락 공식 제휴 리조트 예약 안내, 공항 의전, 여행 정보 매거진 열람 서비스의 이용 조건과 절차를 규정합니다.</p>
        <h2 style="font-size:20px;font-weight:700;margin:24px 0 8px;">제2조 (이용 연령 및 준수사항)</h2>
        <p>제휴 복합 카지노 리조트 관련 안내 및 VIP 컨시어지 서비스는 만 18세 이상 성인 고객을 대상으로 하며, 필리핀 현지 법령 및 PAGCOR 규정을 준수합니다.</p>
        <h2 style="font-size:20px;font-weight:700;margin:24px 0 8px;">제3조 (투명 정산 및 책임 한계)</h2>
        <p>모든 객실 조건·바우처·정산 기준은 사전 상담 단계에서 투명하게 고지되며, 천재지변·항공 지연 등 불가항력적 사유 발생 시 현지 전담 매니저가 대체 일정을 지원합니다.</p>`,
    },
  ]) {
    const url = `${SITE_URL}${policy.path}`;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        websiteNode,
        orgNode,
        { '@type': 'WebPage', '@id': `${url}#page`, name: policy.title, description: policy.description, url },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: '홈', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: policy.name, item: url },
          ],
        },
      ],
    };
    writeRouteHtml(
      policy.path,
      renderTemplatePage(templateHtml, {
        title: policy.title,
        description: policy.description,
        canonicalUrl: url,
        image: `${SITE_URL}/logo.jpg`,
        jsonLd,
        ssrBlock: buildSsrShell({ headerLabel: policy.name, mainHtml: policy.body, SITE_CONFIG, siteConfigData }),
      })
    );
    generatedCount++;
  }

  // 8. Prerender every Magazine Post (/magazine/{slug}/), marking isExpired as noindex, follow
  for (const post of activePosts) {
    const slug = getPostSlug(post);
    const postPath = getPostPath(post);
    const postUrl = getPostCanonicalUrl(post);
    const title = `${post.title || 'VIP 가이드'} | ${SITE_CONFIG.brandName}`;
    const description = formatSeoDescription(
      post.summary,
      post.content,
      `${post.title} - ${SITE_CONFIG.brandName}`,
      70,
      115
    );
    const image = resolvePostImage(post);
    const isoDate = /^\d{4}-\d{2}-\d{2}$/.test(post.date || '')
      ? `${post.date}T09:00:00+09:00`
      : post.createdAt
      ? new Date(post.createdAt).toISOString()
      : new Date().toISOString();

    const guideFaqs = getGuideFaqsForPost(post);
    const rawExtractedFaqs = extractFaqFromPost(post);
    const seenFaqQ = new Set();
    const extractedFaqs = [...guideFaqs, ...rawExtractedFaqs].filter((f) => {
      const qKey = String(f?.question || '').trim();
      if (!qKey || seenFaqQ.has(qKey)) return false;
      seenFaqQ.add(qKey);
      return true;
    });
    const relatedResorts = inferRelatedResorts(post);
    const relatedArticles = indexablePosts
      .filter((other) => other.id !== post.id)
      .slice(0, 4);

    const graph = [
      websiteNode,
      orgNode,
      {
        '@type': ['Article', 'BlogPosting'],
        '@id': `${postUrl}#article`,
        headline: post.title,
        description,
        articleSection: post.category || '매거진',
        image: [image],
        datePublished: isoDate,
        dateModified: isoDate,
        inLanguage: 'ko-KR',
        author: {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: EDITORIAL_TEAM_NAME,
        },
        publisher: { '@id': `${SITE_URL}/#organization` },
        mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '홈', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: '커뮤니티 매거진', item: `${SITE_URL}/community/` },
          { '@type': 'ListItem', position: 3, name: post.title, item: postUrl },
        ],
      },
    ];

    if (extractedFaqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${postUrl}#faq`,
        mainEntity: extractedFaqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      });
    }

    const bodyHtml = cleanPostHtmlForSsr(post);
    const mainHtml = `
          <nav aria-label="경로" style="font-size:13px;color:#64748b;margin-bottom:16px;">
            <a href="${SITE_URL}/" style="color:#30308A;">홈</a> &gt; <a href="${SITE_URL}/community/" style="color:#30308A;">커뮤니티 매거진</a> &gt; <strong>${escapeHtml(post.title)}</strong>
          </nav>
          <div style="font-size:13px;font-weight:700;color:#30308A;margin-bottom:8px;">${escapeHtml(post.category || '매거진')}${post.date ? ` · ${escapeHtml(post.date)}` : ''} · 작성: ${escapeHtml(EDITORIAL_TEAM_NAME)}</div>
          <h1 style="font-size:30px;font-weight:800;line-height:1.35;color:#0f172a;margin:0 0 16px;word-break:keep-all;">${escapeHtml(post.title)}</h1>
          <p style="font-size:16px;font-weight:500;line-height:1.7;color:#475569;margin:0 0 24px;">${escapeHtml(cleanSnippet(post.summary || description))}</p>
          <article style="margin-bottom:32px;">
            ${bodyHtml}
          </article>
          ${
            extractedFaqs.length > 0
              ? `<section style="margin-bottom:32px;"><h2 style="font-size:20px;font-weight:700;margin:0 0 12px;">자주 묻는 질문 (FAQ)</h2>${extractedFaqs
                  .map(
                    (f) =>
                      `<div style="margin-bottom:12px;padding:14px;background:#f8fafc;border-radius:10px;"><h3 style="font-size:15px;font-weight:700;margin:0 0 4px;">Q. ${escapeHtml(
                        f.question
                      )}</h3><p style="margin:0;">A. ${escapeHtml(f.answer)}</p></div>`
                  )
                  .join('')}</section>`
              : ''
          }
          <section style="margin-bottom:28px;padding:20px;background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0;">
            <h2 style="font-size:18px;font-weight:700;margin:0 0 10px;">관련 제휴 리조트 바로가기</h2>
            <ul style="padding-left:20px;margin:0 0 16px;">
              ${relatedResorts
                .map(
                  (r) =>
                    `<li><a href="${SITE_URL}/resorts/${r.slug}/" style="color:#30308A;font-weight:700;">${escapeHtml(
                      r.name
                    )} VIP 프리룸 &amp; 의전 혜택 가이드 보기</a></li>`
                )
                .join('\n              ')}
            </ul>
            <h2 style="font-size:18px;font-weight:700;margin:0 0 10px;">함께 읽으면 좋은 연관 가이드</h2>
            <ul style="padding-left:20px;margin:0;">
              ${relatedArticles
                .map(
                  (other) =>
                    `<li><a href="${escapeHtml(getPostCanonicalUrl(other))}" style="color:#30308A;">${escapeHtml(
                      other.title
                    )}</a></li>`
                )
                .join('\n              ')}
            </ul>
          </section>`;

    writeRouteHtml(
      postPath,
      renderTemplatePage(templateHtml, {
        title,
        description,
        canonicalUrl: postUrl,
        image,
        ogType: 'article',
        robotsContent: post.isExpired ? 'noindex, follow' : undefined,
        jsonLd: { '@context': 'https://schema.org', '@graph': graph },
        ssrBlock: buildSsrShell({ headerLabel: post.category || '매거진', mainHtml, SITE_CONFIG, siteConfigData }),
      })
    );
    generatedCount++;
  }

  // 9. Sync dist/sitemap.xml & public/sitemap.xml, dist/robots.txt & public/robots.txt
  const todayStr = new Date().toISOString().split('T')[0];
  const resortSitemap = RESORT_SLUGS.map((slug) => {
    const meta = RESORT_ROUTE_META[slug];
    return `  <url>\n    <loc>${SITE_URL}/resorts/${slug}/</loc>\n    <lastmod>${todayStr}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n    <image:image>\n      <image:loc>${SITE_URL}${meta.image}</image:loc>\n      <image:title>${escapeXml(meta.name)}</image:title>\n    </image:image>\n  </url>`;
  });

  const staticSitemap = [
    { path: '/promotions/', changefreq: 'daily', priority: '0.9' },
    { path: '/concierge/', changefreq: 'weekly', priority: '0.85' },
    { path: '/about/', changefreq: 'monthly', priority: '0.8' },
    { path: '/community/', changefreq: 'daily', priority: '0.9' },
    { path: '/privacy/', changefreq: 'yearly', priority: '0.3' },
    { path: '/terms/', changefreq: 'yearly', priority: '0.3' },
  ].map(
    (p) =>
      `  <url>\n    <loc>${SITE_URL}${p.path}</loc>\n    <lastmod>${todayStr}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`
  );

  const postSitemap = indexablePosts.map((post) => {
    const postDate = /^\d{4}-\d{2}-\d{2}$/.test(post.date || '') ? post.date : todayStr;
    const loc = getPostCanonicalUrl(post);
    const thumb = resolvePostImage(post);
    return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${postDate}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n    <image:image>\n      <image:loc>${escapeXml(thumb)}</image:loc>\n      <image:title>${escapeXml(post.title || '')}</image:title>\n    </image:image>\n  </url>`;
  });

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n  <url>\n    <loc>${SITE_URL}/</loc>\n    <lastmod>${todayStr}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n    <image:image>\n      <image:loc>${SITE_URL}/logo.jpg</image:loc>\n      <image:title>${escapeXml(SITE_CONFIG.brandName)} 공식 로고</image:title>\n    </image:image>\n  </url>\n\n${resortSitemap.join('\n\n')}\n\n${staticSitemap.join('\n\n')}\n\n${postSitemap.join('\n\n')}\n</urlset>\n`;

  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /*?admin=',
    'Disallow: /*?action=write',
    'Disallow: /*?edit=',
    '',
    'User-agent: Yeti',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /*?admin=',
    'Disallow: /*?action=write',
    'Disallow: /*?edit=',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /*?admin=',
    'Disallow: /*?action=write',
    'Disallow: /*?edit=',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n');

  writeFileSync(resolve(rootDir, 'public/sitemap.xml'), sitemapXml, 'utf8');
  writeFileSync(resolve(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
  writeFileSync(resolve(rootDir, 'public/robots.txt'), robotsTxt, 'utf8');
  writeFileSync(resolve(distDir, 'robots.txt'), robotsTxt, 'utf8');

  console.log(`🎉 Prerender complete! Generated ${generatedCount} static HTML pages inside dist/ + updated sitemap.xml & robots.txt.`);
}

runPrerender()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Prerender failed:', err);
    process.exit(1);
  });
