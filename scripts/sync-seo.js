import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { resolve } from 'path';
import sharp from 'sharp';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, getDoc } from 'firebase/firestore';
import {
  SITE_URL,
  BRAND_NAME,
  EDITORIAL_TEAM_NAME,
  RESORT_SLUGS,
  RESORT_ROUTE_META,
  LEGACY_POST_ALIASES,
  decodeHtmlEntities,
  escapeXml,
  formatSeoDescription,
  extractFirstContentImage,
  getPostSlug,
  getPostCanonicalUrl,
  normalizeEditorialCopy,
  normalizeEditorialAuthor,
  normalizeSiteSeoDescription,
} from '../src/utils/seoCore.js';

const rootDir = process.cwd();
const configPath = resolve(rootDir, 'firebase-applet-config.json');
const indexHtmlPath = resolve(rootDir, 'index.html');
const sitemapPath = resolve(rootDir, 'public/sitemap.xml');
const robotsPath = resolve(rootDir, 'public/robots.txt');
const postsImgDir = resolve(rootDir, 'public/images/posts');

const isUsableImageUrl = (url) =>
  typeof url === 'string' &&
  url.trim().length > 0 &&
  !url.trim().startsWith('data:') &&
  !/pstatic\.net/i.test(url);

function extractInlineDataImage(content = '') {
  if (!content) return '';
  const m = String(content).match(/src=["'](data:image\/[^"']+)["']/i);
  return m ? m[1] : '';
}

async function ensureMaterializedThumb(post) {
  if (!post || !post.id) return;
  if (isUsableImageUrl(post.thumbnail)) return;
  if (Array.isArray(post.images) && post.images.some(isUsableImageUrl)) return;

  const safeId = String(post.id).replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId) return;

  const existingCandidates = [
    `post_${safeId}_thumb.webp`,
    `${safeId}_thumb.webp`,
    `post_${safeId}_img_0.webp`,
  ];
  for (const fname of existingCandidates) {
    if (existsSync(resolve(postsImgDir, fname))) {
      return;
    }
  }

  let dataUri = '';
  if (typeof post.thumbnail === 'string' && post.thumbnail.startsWith('data:image/')) {
    dataUri = post.thumbnail;
  } else if (Array.isArray(post.images)) {
    const foundData = post.images.find((u) => typeof u === 'string' && u.startsWith('data:image/'));
    if (foundData) dataUri = foundData;
  }
  if (!dataUri && post.content) {
    dataUri = extractInlineDataImage(post.content);
  }
  if (!dataUri) return;

  const base64Match = dataUri.match(/^data:image\/[a-zA-Z0-9.+-]+;base64,(.+)$/s);
  if (!base64Match) return;

  try {
    mkdirSync(postsImgDir, { recursive: true });
    const buf = Buffer.from(base64Match[1], 'base64');
    const outPath = resolve(postsImgDir, `post_${safeId}_thumb.webp`);
    await sharp(buf)
      .rotate()
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(outPath);
    console.log(`🖼️ Materialized WebP thumbnail: public/images/posts/post_${safeId}_thumb.webp`);
  } catch (err) {
    console.warn(`⚠️ Failed to materialize thumbnail for ${post.id}:`, err.message);
  }
}

async function syncSEO() {
  console.log('🔄 Starting SEO, Clean URL & Sitemap Synchronization...');

  let posts = [];
  let siteConfig = null;

  if (existsSync(configPath)) {
    try {
      const config = JSON.parse(readFileSync(configPath, 'utf8'));
      const app = initializeApp(config);
      const db = config.firestoreDatabaseId ? getFirestore(app, config.firestoreDatabaseId) : getFirestore(app);

      const configDoc = await getDoc(doc(db, 'site_config', 'main'));
      if (configDoc.exists()) {
        siteConfig = configDoc.data();
        console.log(`✅ Loaded siteConfig from Firestore. SEO Title: "${siteConfig.seoTitle || siteConfig.siteName}"`);
      }

      const postsSnap = await getDocs(collection(db, 'posts'));
      posts = postsSnap.docs.map((d) => ({ ...d.data(), id: d.id }));
      console.log(`✅ Loaded ${posts.length} posts from Firestore.`);
    } catch (err) {
      console.warn('⚠️ Could not fetch from Firestore, falling back to local defaults:', err.message);
    }
  }

  const loadFallbackPosts = () => {
    try {
      const tsPath = resolve(rootDir, 'src/data/initialData.ts');
      if (!existsSync(tsPath)) return [];
      const ts = readFileSync(tsPath, 'utf8');
      const start = ts.indexOf('export const initialPosts: PostItem[] = [');
      const end = ts.indexOf('export const initialFAQs: FAQItem[]');
      if (start !== -1 && end !== -1) {
        const snippet = ts.substring(start + 'export const initialPosts: PostItem[] = '.length, end).trim();
        const cleaned = snippet.replace(/;\s*$/, '');
        return eval(`(${cleaned})`);
      }
    } catch (e) {
      console.warn('⚠️ Could not load local initialPosts fallback:', e.message);
    }
    return [];
  };

  if (posts.length === 0) {
    posts = loadFallbackPosts();
    console.log(`ℹ️ Using ${posts.length} local posts from initialData.ts as fallback.`);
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

  posts = cleanPosts;
  console.log(`✅ Final clean deduplicated posts count: ${posts.length}`);

  if (posts.length === 0) {
    console.log('ℹ️ No posts found. Skipping static update.');
    return;
  }

  // Materialize data:image thumbnails into public/images/posts/*.webp so no active article defaults unnecessarily to /logo.jpg
  for (const post of posts) {
    await ensureMaterializedThumb(post);
  }

  const cleanSnippet = (text) => {
    if (!text) return '';
    return normalizeEditorialCopy(
      decodeHtmlEntities(String(text))
        .replace(/\[[^\]]+\]/g, ' ')
        .replace(/\*\*/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    );
  };

  const escapeSingleQuote = (str = '') => String(str).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

  const targetSiteName = (siteConfig && siteConfig.siteName) || BRAND_NAME;

  const resolveThumbUrl = (post) => {
    if (isUsableImageUrl(post.thumbnail)) {
      return post.thumbnail.startsWith('/') ? `${SITE_URL}${post.thumbnail}` : post.thumbnail;
    }
    const validImg = Array.isArray(post.images) ? post.images.find(isUsableImageUrl) : '';
    if (validImg) {
      return validImg.startsWith('/') ? `${SITE_URL}${validImg}` : validImg;
    }
    const safeId = String(post.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    for (const candidateName of [`post_${safeId}_thumb.webp`, `${safeId}_thumb.webp`, `post_${safeId}_img_0.webp`]) {
      if (existsSync(resolve(postsImgDir, candidateName))) {
        return `${SITE_URL}/images/posts/${candidateName}`;
      }
    }
    const contentImg = extractFirstContentImage(post.content || '');
    if (contentImg) {
      return contentImg.startsWith('/') ? `${SITE_URL}${contentImg}` : contentImg;
    }
    return `${SITE_URL}/logo.jpg`;
  };

  // 1. Build lightweight legacy ID -> slug map (ZERO bloated title/desc/image duplication)
  const idToSlugMap = {};
  const slugToIdMap = {};
  const legacySlugObj = {};

  for (const post of posts) {
    if (post.category === '공지사항' || String(post.id).startsWith('notice-')) continue;
    const slug = getPostSlug(post);
    idToSlugMap[post.id] = slug;
    slugToIdMap[slug] = post.id;
    legacySlugObj[post.id] = slug;
  }

  // Keep only distinct legacy alias keys (avoid duplicate '8' / 'post-4' clutter alongside 'post-8' & '4')
  for (const [aliasKey, targetId] of Object.entries(LEGACY_POST_ALIASES)) {
    if (aliasKey === 'post-4' || aliasKey === '1' || aliasKey === 'post-1') continue;
    if (idToSlugMap[targetId] && !legacySlugObj[aliasKey]) {
      legacySlugObj[aliasKey] = idToSlugMap[targetId];
    }
  }

  const legacySlugEntries = Object.entries(legacySlugObj)
    .map(([key, slug]) => `          '${escapeSingleQuote(key)}': '${escapeSingleQuote(slug)}'`)
    .join(',\n');

  const escapeHtml = (str = '') =>
    decodeHtmlEntities(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const toRfc822 = (dateStr, createdAt) => {
    if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      const parsed = new Date(`${dateStr}T09:00:00+09:00`);
      if (!Number.isNaN(parsed.getTime())) return parsed.toUTCString();
    }
    if (typeof createdAt === 'number' && createdAt > 0) {
      const parsed = new Date(createdAt);
      if (!Number.isNaN(parsed.getTime())) return parsed.toUTCString();
    }
    return new Date().toUTCString();
  };

  // Indexable posts exclude notices AND expired promotions
  const indexablePosts = posts.filter(
    (p) => p.category !== '공지사항' && !String(p.id).startsWith('notice-') && !p.isExpired
  );

  // 2. Semantic SSR articles with clean /magazine/{slug}/ URLs
  const ssrArticles = indexablePosts
    .map((post) => {
      const cleanDesc = escapeHtml(
        formatSeoDescription(post.summary, post.content, `${post.title} - ${targetSiteName}`, 80, 180)
      );
      const safeTitle = escapeHtml(post.title || 'VIP 리포트');
      const postUrl = getPostCanonicalUrl(post);
      return `          <article style="margin-bottom:20px;">\n            <h3 style="font-size:16px;font-weight:700;margin:0 0 6px;"><a href="${escapeHtml(postUrl)}" style="color:#30308A;">${safeTitle}</a></h3>\n            <p style="font-size:14px;line-height:1.6;color:#475569;margin:0;">${cleanDesc}</p>\n          </article>`;
    })
    .join('\n');

  // 3. Update index.html with lightweight legacy ID->slug redirect/canonical helper & semantic SSR
  if (existsSync(indexHtmlPath)) {
    let indexHtml = readFileSync(indexHtmlPath, 'utf8');

    const legacyScriptBlock = `<link rel="canonical" id="canonical-url" href="https://oasis46.com/" />
    <script>
      (function() {
        try {
          var params = new URLSearchParams(window.location.search || '');
          if (params.has('edit') || params.has('action')) return;
          var postId = params.get('post') || params.get('postId') || params.get('p');
          if (!postId) return;
          var legacySlugMap = {
${legacySlugEntries}
          };
          var key = String(postId).trim();
          var normalizedKey = key.replace(/^post-/, '');
          var slug =
            legacySlugMap[key] ||
            legacySlugMap[key.toLowerCase()] ||
            legacySlugMap[normalizedKey] ||
            legacySlugMap['post-' + key] ||
            legacySlugMap['promo-' + key];
          if (slug) {
            var targetPath = '/magazine/' + encodeURIComponent(slug) + '/';
            var canonicalLink = document.getElementById('canonical-url');
            if (canonicalLink) canonicalLink.setAttribute('href', 'https://oasis46.com' + targetPath);
            if (window.history && window.history.replaceState) {
              window.history.replaceState(null, '', targetPath);
            }
          }
        } catch (e) {}
      })();
    </script>`;

    const inlineResolverRegex = /<link rel="canonical" id="canonical-url"[^\n]*\/>\s*<script>[\s\S]*?<\/script>/i;
    if (inlineResolverRegex.test(indexHtml)) {
      indexHtml = indexHtml.replace(inlineResolverRegex, () => legacyScriptBlock);
    }

    const resortLinksHtml = RESORT_SLUGS.map((slug) => {
      const meta = RESORT_ROUTE_META[slug];
      return `            <li><a href="${SITE_URL}/resorts/${slug}/" style="color:#30308A;font-weight:700;">${escapeHtml(meta.name)} (${escapeHtml(meta.englishName)})</a> — ${escapeHtml(meta.description)}</li>`;
    }).join('\n');

    const ssrContentRegex = /<!-- SSR_DYNAMIC_CONTENT_START -->[\s\S]*?<!-- SSR_DYNAMIC_CONTENT_END -->/;
    const newSsrContent = `<!-- SSR_DYNAMIC_CONTENT_START -->
        <section style="margin-bottom:36px;">
          <h2 style="font-size:22px;font-weight:800;margin:0 0 12px;color:#0f172a;">${escapeHtml(targetSiteName)} — 필리핀 마닐라·클락 5성급 리조트 공식 VIP 에이전시</h2>
          <p style="font-size:15px;line-height:1.7;color:#334155;margin:0 0 12px;">${escapeHtml(targetSiteName)}는 필리핀 마닐라 엔터테인먼트 시티(오카다 마닐라, 솔레어 리조트, 시티오브드림즈 COD, 뉴포트월드 리조트, 웨스트사이드시티 리조트) 및 클락(한 카지노) 공식 VIP 컨시어지 서비스를 제공합니다.</p>
          <p style="font-size:15px;line-height:1.7;color:#334155;margin:0;">13년 현지 직영 운영 경험을 바탕으로 5성급 스위트룸 프리룸 지원, 공항 VIP 패스트트랙 입국 의전, 전용 리무진 픽업 및 24시간 한국인 1:1 전담 케어를 안내합니다.</p>
        </section>
        <section style="margin-bottom:36px;">
          <h2 style="font-size:20px;font-weight:700;margin:0 0 16px;color:#0f172a;">주요 제휴 리조트 및 VIP 가이드</h2>
          <ul style="padding-left:20px;margin:0;line-height:1.8;color:#334155;font-size:14px;">
${resortLinksHtml}
          </ul>
          <nav aria-label="주요 서비스 링크" style="margin-top:16px;display:flex;flex-wrap:wrap;gap:14px;font-size:14px;font-weight:700;">
            <a href="${SITE_URL}/promotions/" style="color:#30308A;">VIP 프로모션 전체보기</a>
            <a href="${SITE_URL}/concierge/" style="color:#30308A;">VIP 이용절차 안내</a>
            <a href="${SITE_URL}/about/" style="color:#30308A;">에이전시 소개</a>
            <a href="${SITE_URL}/community/" style="color:#30308A;">커뮤니티 매거진</a>
          </nav>
        </section>
        <section>
          <h2 style="font-size:20px;font-weight:700;margin:0 0 16px;color:#0f172a;">커뮤니티 매거진 및 VIP 프로모션 안내 (${indexablePosts.length}건)</h2>
${ssrArticles}
        </section>
        <!-- SSR_DYNAMIC_CONTENT_END -->`;

    if (ssrContentRegex.test(indexHtml)) {
      indexHtml = indexHtml.replace(ssrContentRegex, () => newSsrContent);
    }

    // Meaningful semantic noscript fallback (strictly 0 <h1> tags)
    const noscriptRegex = /<noscript id="seo-crawlable-fallback">[\s\S]*?<\/noscript>/;
    const newNoscript = `<noscript id="seo-crawlable-fallback">
      <section aria-label="${escapeHtml(targetSiteName)} 공식 안내" style="max-width:960px;margin:24px auto;padding:24px;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans KR',sans-serif;color:#1e293b;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
        <h2 style="font-size:20px;font-weight:800;margin:0 0 10px;color:#0f172a;">${escapeHtml(targetSiteName)} | 필리핀 마닐라 · 클락 공식 VIP 컨시어지</h2>
        <p style="font-size:14px;line-height:1.7;margin:0 0 16px;color:#334155;">
          ${escapeHtml(targetSiteName)}는 필리핀 마닐라 엔터테인먼트 시티와 뉴포트 시티, 클락 경제자유구역의 주요 5성급 복합 카지노 리조트와 정식 협력하여 VIP 객실 프리룸, 공항 패스트트랙, 전용 의전 차량, 24시간 한국인 전담 케어 서비스를 제공합니다.
        </p>
        <nav aria-label="주요 페이지 및 제휴 리조트 안내" style="margin-bottom:16px;">
          <h3 style="font-size:15px;font-weight:700;margin:0 0 8px;color:#0f172a;">주요 제휴 리조트</h3>
          <ul style="margin:0 0 12px;padding-left:18px;line-height:1.8;font-size:14px;">
            <li><a href="${SITE_URL}/resorts/okada-manila/" style="color:#30308A;">오카다 마닐라 VIP 가이드</a></li>
            <li><a href="${SITE_URL}/resorts/solaire/" style="color:#30308A;">솔레어 리조트 VIP 가이드</a></li>
            <li><a href="${SITE_URL}/resorts/city-of-dreams/" style="color:#30308A;">시티오브드림즈 마닐라 VIP 가이드</a></li>
            <li><a href="${SITE_URL}/resorts/newport-world/" style="color:#30308A;">뉴포트월드 리조트 VIP 가이드</a></li>
            <li><a href="${SITE_URL}/resorts/westside-city/" style="color:#30308A;">웨스트사이드시티 리조트 VIP 가이드</a></li>
          </ul>
          <h3 style="font-size:15px;font-weight:700;margin:0 0 8px;color:#0f172a;">서비스 메뉴 및 공식 문의</h3>
          <ul style="margin:0;padding-left:18px;line-height:1.8;font-size:14px;">
            <li><a href="${SITE_URL}/about/" style="color:#30308A;">에이전시 소개</a> · <a href="${SITE_URL}/promotions/" style="color:#30308A;">VIP 프로모션</a> · <a href="${SITE_URL}/concierge/" style="color:#30308A;">이용절차 및 컨시어지</a> · <a href="${SITE_URL}/community/" style="color:#30308A;">커뮤니티 매거진</a></li>
            <li><a href="${SITE_URL}/privacy/" style="color:#30308A;">개인정보처리방침</a> · <a href="${SITE_URL}/terms/" style="color:#30308A;">이용약관</a></li>
            <li>공식 이메일주소: tony530421@gmail.com · 카카오톡 oasis66 · 텔레그램 @oasis46 (24시간 운영)</li>
          </ul>
        </nav>
      </section>
    </noscript>`;

    if (noscriptRegex.test(indexHtml)) {
      indexHtml = indexHtml.replace(noscriptRegex, () => newNoscript);
    }

    const safeBrand = escapeHtml(targetSiteName);
    indexHtml = indexHtml.replace(/<meta property="og:site_name" content=".*?" \/>/, () => `<meta property="og:site_name" content="${safeBrand}" />`);
    indexHtml = indexHtml.replace(/<meta name="application-name" content=".*?" \/>/, () => `<meta name="application-name" content="${safeBrand}" />`);
    indexHtml = indexHtml.replace(/<meta name="apple-mobile-web-app-title" content=".*?" \/>/, () => `<meta name="apple-mobile-web-app-title" content="${safeBrand}" />`);

    if (siteConfig && siteConfig.seoTitle) {
      const safeSeoTitle = escapeHtml(siteConfig.seoTitle);
      indexHtml = indexHtml.replace(/<title>.*?<\/title>/, () => `<title>${safeSeoTitle}</title>`);
      indexHtml = indexHtml.replace(/<meta property="og:title" content=".*?" \/>/, () => `<meta property="og:title" content="${safeSeoTitle}" />`);
      indexHtml = indexHtml.replace(/<meta name="twitter:title" content=".*?" \/>/, () => `<meta name="twitter:title" content="${safeSeoTitle}" />`);
    }

    const normalizedSeoDesc = normalizeSiteSeoDescription(siteConfig?.seoDescription || '');
    const safeSeoDesc = escapeHtml(normalizedSeoDesc);
    indexHtml = indexHtml.replace(/<meta name="description" content=".*?" \/>/, () => `<meta name="description" content="${safeSeoDesc}" />`);
    indexHtml = indexHtml.replace(/<meta property="og:description" content=".*?" \/>/, () => `<meta property="og:description" content="${safeSeoDesc}" />`);
    indexHtml = indexHtml.replace(/<meta name="twitter:description" content=".*?" \/>/, () => `<meta name="twitter:description" content="${safeSeoDesc}" />`);
    indexHtml = indexHtml.replace(
      /("@type":\s*"WebSite",[\s\S]*?"description":\s*)"[^"]*"/,
      (_, prefix) => `${prefix}${JSON.stringify(normalizedSeoDesc)}`
    );

    indexHtml = indexHtml.replace(
      /("@type":\s*(?:"(?:WebSite|Organization|TravelAgency)"|\[\s*"Organization"\s*,\s*"TravelAgency"\s*\]),[\s\S]*?"name":\s*)"[^"]*"/g,
      (_, prefix) => `${prefix}${JSON.stringify(targetSiteName)}`
    );

    writeFileSync(indexHtmlPath, indexHtml, 'utf8');
    console.log('✅ Updated index.html with lightweight legacySlugMap, clean semantic SSR, and noscript fallback.');
  }

  // 4. Generate clean public/sitemap.xml & public/robots.txt & thumb/slug maps
  const todayStr = new Date().toISOString().split('T')[0];

  const thumbMap = {};
  for (const post of posts) {
    if (post.category === '공지사항' || String(post.id).startsWith('notice-')) continue;
    const thumb = resolveThumbUrl(post);
    if (thumb && thumb !== `${SITE_URL}/logo.jpg`) {
      thumbMap[post.id] = thumb.startsWith(SITE_URL) ? thumb.replace(SITE_URL, '') : thumb;
    }
  }

  const resortEntries = RESORT_SLUGS.map((slug) => {
    const meta = RESORT_ROUTE_META[slug];
    return `  <url>\n    <loc>${SITE_URL}/resorts/${slug}/</loc>\n    <lastmod>${todayStr}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n    <image:image>\n      <image:loc>${SITE_URL}${meta.image}</image:loc>\n      <image:title>${escapeXml(meta.name)}</image:title>\n    </image:image>\n  </url>`;
  });

  const staticPageEntries = [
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

  const postEntries = indexablePosts.map((post) => {
    const postDate = /^\d{4}-\d{2}-\d{2}$/.test(post.date) ? post.date : todayStr;
    const thumb = resolveThumbUrl(post);
    const loc = getPostCanonicalUrl(post);
    const cleanTitle = escapeXml(post.title || '');
    return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${postDate}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n    <image:image>\n      <image:loc>${escapeXml(thumb)}</image:loc>\n      <image:title>${cleanTitle}</image:title>\n    </image:image>\n  </url>`;
  });

  const sitemapUrls = [
    `  <!-- Main Home Page -->\n  <url>\n    <loc>${SITE_URL}/</loc>\n    <lastmod>${todayStr}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n    <image:image>\n      <image:loc>${SITE_URL}/logo.jpg</image:loc>\n      <image:title>${escapeXml(targetSiteName)} 공식 로고</image:title>\n    </image:image>\n  </url>`,
    `  <!-- Partner Resorts (${RESORT_SLUGS.length} pages) -->`,
    ...resortEntries,
    `  <!-- Core Service & Policy Pages -->`,
    ...staticPageEntries,
    `  <!-- Magazine Posts (${indexablePosts.length} clean slug entries) -->`,
    ...postEntries,
  ].join('\n\n');

  writeFileSync(
    resolve(rootDir, 'netlify/functions/thumb-map.mjs'),
    `// Auto-generated by scripts/sync-seo.js\nexport const KNOWN_THUMBS = ${JSON.stringify(thumbMap, null, 2)};\n`,
    'utf8'
  );

  writeFileSync(
    resolve(rootDir, 'src/utils/knownThumbs.ts'),
    `// Auto-generated by scripts/sync-seo.js\nexport const KNOWN_THUMBS: Record<string, string> = ${JSON.stringify(thumbMap, null, 2)};\n`,
    'utf8'
  );

  writeFileSync(
    resolve(rootDir, 'netlify/functions/slug-map.mjs'),
    `// Auto-generated by scripts/sync-seo.js\nexport const ID_TO_SLUG = ${JSON.stringify(idToSlugMap, null, 2)};\nexport const SLUG_TO_ID = ${JSON.stringify(slugToIdMap, null, 2)};\n`,
    'utf8'
  );

  const fullSitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sitemapUrls}\n</urlset>\n`;

  writeFileSync(sitemapPath, fullSitemapXml, 'utf8');
  console.log(`✅ Successfully generated public/sitemap.xml (${1 + RESORT_SLUGS.length + staticPageEntries.length + indexablePosts.length} clean URLs).`);

  // 5. Generate public/robots.txt (Allow: / + Sitemap)
  const robotsTxt = `User-agent: *\nAllow: /\n\nUser-agent: Yeti\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
  writeFileSync(robotsPath, robotsTxt, 'utf8');
  console.log('✅ Generated public/robots.txt.');

  // 6. Generate public/rss.xml with clean /magazine/{slug}/ URLs
  const rssItems = indexablePosts
    .map((post) => {
      const link = getPostCanonicalUrl(post);
      const rawDesc = cleanSnippet(post.summary) || cleanSnippet(post.content);
      const desc = rawDesc.slice(0, 400) || `${post.title} - ${targetSiteName}`;
      const authorName = EDITORIAL_TEAM_NAME;
      return `    <item>\n      <title>${escapeXml(post.title || '오아시스 VIP 리포트')}</title>\n      <link>${escapeXml(link)}</link>\n      <guid isPermaLink="true">${escapeXml(link)}</guid>\n      <category>${escapeXml(post.category || '매거진')}</category>\n      <author>${escapeXml(`tony530421@gmail.com (${authorName})`)}</author>\n      <dc:creator>${escapeXml(authorName)}</dc:creator>\n      <pubDate>${toRfc822(post.date, post.createdAt)}</pubDate>\n      <description>${escapeXml(desc)}</description>\n    </item>`;
    })
    .join('\n');

  const fullRssXml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">\n  <channel>\n    <title>${escapeXml(targetSiteName)} | 필리핀 마닐라 카지노 공식 VIP 에이전시</title>\n    <link>${SITE_URL}/</link>\n    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />\n    <description>${escapeXml(targetSiteName)} - 필리핀 마닐라 및 클락 5성급 카지노 리조트 공식 VIP 에이전트 프로모션, 호텔 정보 및 여행 가이드</description>\n    <language>ko</language>\n    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n${rssItems}\n  </channel>\n</rss>\n`;

  writeFileSync(resolve(rootDir, 'public/rss.xml'), fullRssXml, 'utf8');
  console.log(`✅ Successfully generated public/rss.xml with ${indexablePosts.length} clean items.`);
}

syncSEO()
  .then(() => {
    console.log('🎉 SEO sync completed successfully.');
    process.exit(0);
  })
  .catch((e) => {
    console.error('❌ SEO sync error:', e);
    process.exit(1);
  });
